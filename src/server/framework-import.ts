/**
 * IMPORTER TRANSACCIONAL DE FRAMEWORK PACKAGES (AUDIT-002).
 *
 * Persiste un `FrameworkPackage` VALIDADO en el catálogo existente:
 *   AssessmentFramework → TemplateVersion → TemplateSection → TemplateRequirement
 *   → TemplateQuestion → TemplateAnswerOption.
 *
 * Importa SÓLO catálogo: NO crea Audit, Diagnostic ni CAPA. Atómico (una
 * transacción). Respeta los triggers de BD (contenido editable sólo en `draft`,
 * versión publicada inmutable) creando la versión en `draft`, insertando el
 * contenido y publicando al final. Respeta RLS (master = organizationId NULL;
 * organización = organizationId del contexto). No permite import cross-tenant.
 *
 * Separación de responsabilidades (módulo puro `audit-engine/persistence`):
 *   parse → canonicalize → hash → plan → persist.
 */

import { randomUUID } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { getPrisma, withOrgContext } from './db';
import {
  parseFrameworkPackage,
  type FrameworkPackage,
} from '@/features/audit-engine/framework-package';
import {
  extractRequirementGuidance,
  hashFrameworkPackage,
  validateSourceMetadata,
  type SourceMetadata,
} from '@/features/audit-engine/persistence';

export type ImportScope = 'master' | 'organization';

export interface FrameworkImportOptions {
  readonly scope: ImportScope;
  readonly organizationId?: string | null;
  readonly createdBy?: string | null;
  readonly sourceMetadata?: SourceMetadata | null;
}

export type FrameworkImportAction = 'created' | 'reused';

export interface FrameworkImportResult {
  readonly action: FrameworkImportAction;
  readonly frameworkId: string;
  readonly versionId: string;
  readonly versionNumber: number;
  readonly contentHash: string;
}

export class FrameworkImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FrameworkImportError';
  }
}

export class FrameworkImportConflictError extends FrameworkImportError {
  constructor(message: string) {
    super(message);
    this.name = 'FrameworkImportConflictError';
  }
}

function assertScopeConsistency(opts: FrameworkImportOptions): void {
  if (opts.scope === 'master' && opts.organizationId) {
    throw new FrameworkImportError('Un import maestro no debe tener organizationId.');
  }
  if (opts.scope === 'organization' && !opts.organizationId) {
    throw new FrameworkImportError('Un import de organización requiere organizationId.');
  }
}

function toDateOrNull(effectiveDate?: string): Date | null {
  return effectiveDate ? new Date(`${effectiveDate}T00:00:00.000Z`) : null;
}

/**
 * Persiste un package dentro de una transacción EXISTENTE (atomicidad delegada al
 * llamador). No abre transacción propia: así es testeable con el patrón de rollback.
 */
export async function persistFrameworkPackage(
  tx: Prisma.TransactionClient,
  input: FrameworkPackage,
  opts: FrameworkImportOptions,
): Promise<FrameworkImportResult> {
  assertScopeConsistency(opts);
  const pkg = parseFrameworkPackage(input);

  const sourceMetaIssues = validateSourceMetadata(opts.sourceMetadata ?? undefined);
  if (sourceMetaIssues.length) throw new FrameworkImportError(sourceMetaIssues.join(' '));

  const organizationId = opts.scope === 'organization' ? opts.organizationId! : null;
  const contentHash = hashFrameworkPackage(pkg);
  const versionLabel = pkg.version.versionLabel ?? null;

  // --- Framework existente o nuevo ---
  const framework = await tx.assessmentFramework.findFirst({
    where: { scope: opts.scope, organizationId, code: pkg.framework.code },
  });
  const frameworkId = framework?.id ?? randomUUID();
  if (!framework) {
    await tx.assessmentFramework.create({
      data: {
        id: frameworkId,
        scope: opts.scope,
        organizationId,
        code: pkg.framework.code,
        name: pkg.framework.name,
        description: pkg.framework.description ?? null,
        createdBy: opts.createdBy ?? null,
      },
    });
  }

  // --- Conflicto / idempotencia respecto a versiones existentes ---
  const existingVersions = await tx.templateVersion.findMany({
    where: { frameworkId },
    select: { id: true, versionNumber: true, versionLabel: true, contentHash: true, status: true },
  });

  const sameLabel = versionLabel
    ? existingVersions.find((v) => v.versionLabel === versionLabel)
    : undefined;
  if (sameLabel) {
    if (sameLabel.contentHash === contentHash) {
      return {
        action: 'reused',
        frameworkId,
        versionId: sameLabel.id,
        versionNumber: sameLabel.versionNumber,
        contentHash,
      };
    }
    throw new FrameworkImportConflictError(
      `Ya existe una versión "${versionLabel}" (status=${sameLabel.status}) con contenido distinto; una versión publicada es inmutable. Crea una etiqueta nueva.`,
    );
  }
  if (!versionLabel) {
    const sameHash = existingVersions.find((v) => v.contentHash === contentHash);
    if (sameHash) {
      return {
        action: 'reused',
        frameworkId,
        versionId: sameHash.id,
        versionNumber: sameHash.versionNumber,
        contentHash,
      };
    }
  }

  // --- Crear versión (draft) ---
  const versionNumber = existingVersions.reduce((max, v) => Math.max(max, v.versionNumber), 0) + 1;
  const versionId = randomUUID();
  await tx.templateVersion.create({
    data: {
      id: versionId,
      scope: opts.scope,
      organizationId,
      frameworkId,
      versionNumber,
      status: 'draft',
      versionLabel,
      effectiveDate: toDateOrNull(pkg.version.effectiveDate),
      scoringConfig: pkg.scoring as unknown as Prisma.InputJsonValue,
      sourceMetadata: opts.sourceMetadata
        ? (opts.sourceMetadata as unknown as Prisma.InputJsonValue)
        : undefined,
      createdBy: opts.createdBy ?? null,
    },
  });

  // --- Secciones ---
  const sectionIdByLogical = new Map<string, string>();
  for (const s of [...pkg.sections].sort((a, b) => a.position - b.position)) {
    const id = randomUUID();
    sectionIdByLogical.set(s.logicalId, id);
    await tx.templateSection.create({
      data: {
        id,
        organizationId,
        templateVersionId: versionId,
        code: s.code,
        title: s.title,
        position: s.position,
        weight: s.weight ?? null,
      },
    });
  }

  // --- Requisitos ---
  const requirementIdByLogical = new Map<string, string>();
  for (const r of [...pkg.requirements].sort((a, b) => a.position - b.position)) {
    const sectionId = sectionIdByLogical.get(r.sectionLogicalId);
    if (!sectionId) {
      throw new FrameworkImportError(
        `Requisito ${r.code}: sección ${r.sectionLogicalId} no resuelta.`,
      );
    }
    const id = randomUUID();
    requirementIdByLogical.set(r.logicalId, id);
    const guidance = extractRequirementGuidance(r);
    await tx.templateRequirement.create({
      data: {
        id,
        organizationId,
        templateVersionId: versionId,
        sectionId,
        code: r.code,
        title: r.title,
        description: r.summary ?? null,
        guidance: guidance ? (guidance as unknown as Prisma.InputJsonValue) : undefined,
        isCritical: r.critical ?? false,
        position: r.position,
      },
    });
  }

  // --- Preguntas + opciones ---
  for (const q of [...(pkg.questions ?? [])].sort((a, b) => a.position - b.position)) {
    const requirementId = requirementIdByLogical.get(q.requirementLogicalId);
    if (!requirementId) {
      throw new FrameworkImportError(
        `Pregunta ${q.code}: requisito ${q.requirementLogicalId} no resuelto.`,
      );
    }
    const questionId = randomUUID();
    await tx.templateQuestion.create({
      data: {
        id: questionId,
        organizationId,
        templateVersionId: versionId,
        requirementId,
        code: q.code,
        prompt: q.prompt,
        questionType: q.questionType,
        weight: q.weight ?? 1,
        isCritical: q.critical ?? false,
        allowsNotApplicable: q.allowsNotApplicable ?? false,
        isScored: q.isScored ?? q.questionType !== 'text',
        position: q.position,
      },
    });
    for (const o of [...(q.options ?? [])].sort((a, b) => a.position - b.position)) {
      await tx.templateAnswerOption.create({
        data: {
          id: randomUUID(),
          organizationId,
          templateVersionId: versionId,
          questionId,
          code: o.code,
          label: o.label,
          scoreFraction: o.scoreFraction,
          position: o.position,
        },
      });
    }
  }

  // --- Publicar (sella el contenido) ---
  await tx.templateVersion.update({
    where: { id: versionId },
    data: { status: 'published', publishedAt: new Date(), contentHash },
  });

  return { action: 'created', frameworkId, versionId, versionNumber, contentHash };
}

/**
 * Entrada de servidor: abre la transacción con el contexto correcto (RLS) y
 * delega en `persistFrameworkPackage`. Master → sin contexto de organización;
 * organización → `withOrgContext`.
 */
export async function importFrameworkPackage(
  input: FrameworkPackage,
  opts: FrameworkImportOptions,
): Promise<FrameworkImportResult> {
  assertScopeConsistency(opts);
  if (opts.scope === 'organization') {
    return withOrgContext(opts.organizationId!, (tx) => persistFrameworkPackage(tx, input, opts));
  }
  return getPrisma().$transaction((tx) => persistFrameworkPackage(tx, input, opts));
}

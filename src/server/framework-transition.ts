/**
 * AUDIT-008 — Lectura de la TRANSICIÓN entre dos FrameworkVersions del mismo marco.
 *
 * SÓLO lectura. Compone el par de versiones (origen → destino) y delega el diff al
 * motor puro `compareFrameworkVersions`, superponiendo mapeos curados de fixture.
 * Nunca muta auditorías/diagnósticos/snapshots/reportes históricos (§12-14/§37-38).
 *
 * Aislamiento por organización (§33): una versión es accesible si es `master` o
 * pertenece a la organización; una versión privada de otra organización no se
 * encuentra (→ 404). Sin N+1: dos consultas de requisitos en bloque.
 */
import { getPrisma } from './db';
import {
  compareFrameworkVersions,
  findTransitionMappings,
  type ComparableRequirement,
  type FrameworkComparison,
} from '@/features/audit-engine';

export class FrameworkTransitionNotFoundError extends Error {
  constructor() {
    super('Marco o versión no encontrados.');
    this.name = 'FrameworkTransitionNotFoundError';
  }
}

export class InvalidVersionPairError extends Error {
  constructor(public readonly reason: string) {
    super(`Par de versiones inválido: ${reason}`);
    this.name = 'InvalidVersionPairError';
  }
}

export interface FrameworkVersionSummary {
  readonly id: string;
  readonly versionLabel: string | null;
  readonly versionNumber: number;
  readonly status: string;
  readonly effectiveDate: string | null;
  readonly scope: string;
  readonly requirementCount: number;
}

export interface FrameworkVersionsData {
  readonly framework: { readonly id: string; readonly code: string; readonly name: string };
  readonly versions: readonly FrameworkVersionSummary[];
}

export interface FrameworkTransitionData {
  readonly framework: { readonly id: string; readonly code: string; readonly name: string };
  readonly source: {
    readonly id: string;
    readonly versionLabel: string | null;
    readonly status: string;
  };
  readonly target: {
    readonly id: string;
    readonly versionLabel: string | null;
    readonly status: string;
  };
  readonly comparison: FrameworkComparison;
  /** true si el diff se apoyó en mapeos curados (no sólo inferencia estructural). */
  readonly hasCuratedMappings: boolean;
}

/** Una versión es visible para la organización si es master o le pertenece. */
function versionAccessWhere(organizationId: string) {
  return { OR: [{ scope: 'master' }, { organizationId }] };
}

function isoDate(d: Date | null): string | null {
  return d ? d.toISOString().slice(0, 10) : null;
}

async function loadFrameworkScoped(organizationId: string, frameworkId: string) {
  const prisma = getPrisma();
  const fw = await prisma.assessmentFramework.findFirst({
    where: {
      id: frameworkId,
      deletedAt: null,
      OR: [{ scope: 'master' }, { organizationId }],
    },
    select: { id: true, code: true, name: true },
  });
  if (!fw) throw new FrameworkTransitionNotFoundError();
  return fw;
}

/**
 * Lista las versiones comparables de un marco (publicadas/archivadas) visibles para
 * la organización, para el selector de par. Sin N+1 (conteo agrupado).
 */
export async function listFrameworkVersions(
  organizationId: string,
  frameworkId: string,
): Promise<FrameworkVersionsData> {
  const prisma = getPrisma();
  const framework = await loadFrameworkScoped(organizationId, frameworkId);

  const versions = await prisma.templateVersion.findMany({
    where: {
      frameworkId,
      status: { in: ['published', 'archived'] },
      ...versionAccessWhere(organizationId),
    },
    orderBy: [{ versionNumber: 'desc' }],
    select: {
      id: true,
      versionLabel: true,
      versionNumber: true,
      status: true,
      effectiveDate: true,
      scope: true,
    },
  });
  const ids = versions.map((v) => v.id);
  const counts = ids.length
    ? await prisma.templateRequirement.groupBy({
        by: ['templateVersionId'],
        where: { templateVersionId: { in: ids } },
        _count: { _all: true },
      })
    : [];
  const countByVersion = new Map(counts.map((c) => [c.templateVersionId, c._count._all]));

  return {
    framework,
    versions: versions.map((v) => ({
      id: v.id,
      versionLabel: v.versionLabel,
      versionNumber: v.versionNumber,
      status: v.status,
      effectiveDate: isoDate(v.effectiveDate),
      scope: v.scope,
      requirementCount: countByVersion.get(v.id) ?? 0,
    })),
  };
}

async function loadVersionScoped(organizationId: string, frameworkId: string, versionId: string) {
  const prisma = getPrisma();
  const v = await prisma.templateVersion.findFirst({
    where: { id: versionId, frameworkId, ...versionAccessWhere(organizationId) },
    select: { id: true, versionLabel: true, status: true },
  });
  return v;
}

async function loadComparableRequirements(versionId: string): Promise<ComparableRequirement[]> {
  const prisma = getPrisma();
  const reqs = await prisma.templateRequirement.findMany({
    where: { templateVersionId: versionId },
    orderBy: { position: 'asc' },
    select: {
      code: true,
      title: true,
      description: true,
      isCritical: true,
      section: { select: { code: true, title: true } },
    },
  });
  return reqs.map((r) => ({
    code: r.code,
    title: r.title,
    sectionCode: r.section?.code ?? null,
    sectionTitle: r.section?.title ?? null,
    summary: r.description,
    isCritical: r.isCritical,
  }));
}

/**
 * Compara dos versiones de un marco. Valida el par (mismo marco, distintas,
 * destino publicado, origen publicado/archivado) y aísla por organización.
 */
export async function getFrameworkTransition(
  organizationId: string,
  frameworkId: string,
  fromVersionId: string,
  toVersionId: string,
): Promise<FrameworkTransitionData> {
  const framework = await loadFrameworkScoped(organizationId, frameworkId);

  if (fromVersionId === toVersionId) {
    throw new InvalidVersionPairError('misma versión origen y destino.');
  }
  const [source, target] = await Promise.all([
    loadVersionScoped(organizationId, frameworkId, fromVersionId),
    loadVersionScoped(organizationId, frameworkId, toVersionId),
  ]);
  // Si alguna no existe/no pertenece al marco/otra org → 404 (incluye cross-tenant).
  if (!source || !target) throw new FrameworkTransitionNotFoundError();

  if (target.status !== 'published') {
    throw new InvalidVersionPairError('la versión destino debe estar publicada.');
  }
  if (source.status !== 'published' && source.status !== 'archived') {
    throw new InvalidVersionPairError('la versión origen debe estar publicada o archivada.');
  }

  const [sourceReqs, targetReqs] = await Promise.all([
    loadComparableRequirements(source.id),
    loadComparableRequirements(target.id),
  ]);

  const mappings = findTransitionMappings(framework.code, source.versionLabel, target.versionLabel);
  const comparison = compareFrameworkVersions({
    source: { versionLabel: source.versionLabel ?? '—', requirements: sourceReqs },
    target: { versionLabel: target.versionLabel ?? '—', requirements: targetReqs },
    mappings,
  });

  return {
    framework,
    source: { id: source.id, versionLabel: source.versionLabel, status: source.status },
    target: { id: target.id, versionLabel: target.versionLabel, status: target.status },
    comparison,
    hasCuratedMappings: mappings.length > 0,
  };
}

/**
 * Puntuación y resumen de EJECUCIÓN de auditoría (AUDIT-003).
 *
 * Conecta la evaluación persistida (`AuditRequirementSnapshot` +
 * `AuditChecklistItem`) con el motor de scoring configurable (AUDIT-001) usando
 * la `ScoringConfig` almacenada en la versión de catálogo (`TemplateVersion.
 * scoringConfig`, AUDIT-002). Progreso ≠ cumplimiento. Sin UI.
 *
 * Lectura pura: no muta datos. El scoping por organización lo garantizan los
 * `where { organizationId }` (coherente con RLS); no abre transacciones.
 */
import { getPrisma } from './db';
import { checkPreparationIntegrity } from './audits';
import {
  computeExecutionScore,
  readScoringConfig,
  type ExecutionEvaluationRow,
  type ExecutionScore,
} from '@/features/audit-engine';

export class AuditScoreNotFoundError extends Error {
  constructor() {
    super('Auditoría no encontrada en esta organización.');
    this.name = 'AuditScoreNotFoundError';
  }
}

async function loadExecutionRows(
  organizationId: string,
  auditId: string,
): Promise<{ rows: ExecutionEvaluationRow[]; templateVersionId: string | null }> {
  const prisma = getPrisma();
  const snapshots = await prisma.auditRequirementSnapshot.findMany({
    where: { auditId, organizationId },
    orderBy: { sequence: 'asc' },
    select: {
      id: true,
      templateVersionId: true,
      sectionCode: true,
      sectionTitle: true,
      requirementCode: true,
      isCritical: true,
    },
  });
  const items = await prisma.auditChecklistItem.findMany({
    where: { auditId, organizationId },
    select: { snapshotId: true, result: true },
  });
  const resultBySnapshot = new Map(items.map((i) => [i.snapshotId, i.result]));
  const templateVersionId = snapshots.find((s) => s.templateVersionId)?.templateVersionId ?? null;
  const rows: ExecutionEvaluationRow[] = snapshots.map((s) => ({
    requirementLogicalId: s.requirementCode || s.id,
    sectionCode: s.sectionCode,
    sectionTitle: s.sectionTitle,
    isCritical: s.isCritical,
    result: resultBySnapshot.get(s.id) ?? 'no_evaluado',
  }));
  return { rows, templateVersionId };
}

/**
 * Calcula progreso y cumplimiento de una auditoría a partir de su checklist y la
 * `ScoringConfig` de la versión EXACTA ligada a los snapshots. Si la versión no
 * tiene config (null) → método `no_score`: sólo progreso, cumplimiento null.
 */
export async function getAuditScore(
  organizationId: string,
  auditId: string,
): Promise<ExecutionScore> {
  const prisma = getPrisma();
  const audit = await prisma.audit.findFirst({
    where: { id: auditId, organizationId },
    select: { id: true },
  });
  if (!audit) throw new AuditScoreNotFoundError();
  // Guarda de integridad (AUDIT-003 §9): no puntuar una preparación parcial,
  // inconsistente o de otra versión como si fuera válida. `empty` y `complete`
  // continúan; parcial/inconsistente/cross-version lanza AuditPreparationIntegrityError.
  await checkPreparationIntegrity(prisma, organizationId, auditId);
  const { rows, templateVersionId } = await loadExecutionRows(organizationId, auditId);
  let scoringJson: unknown = null;
  if (templateVersionId) {
    const version = await prisma.templateVersion.findFirst({
      where: { id: templateVersionId },
      select: { scoringConfig: true },
    });
    scoringJson = version?.scoringConfig ?? null;
  }
  const config = readScoringConfig(scoringJson);
  return computeExecutionScore(rows, config);
}

export interface AuditExecutionSummary {
  readonly audit: {
    readonly id: string;
    readonly folio: string;
    readonly title: string;
    readonly status: string;
    readonly auditType: string;
    readonly scope: string | null;
    readonly normVersionLabel: string | null;
  };
  readonly framework: {
    readonly code: string | null;
    readonly name: string | null;
    readonly versionLabel: string | null;
    readonly versionNumber: number | null;
    readonly templateVersionId: string | null;
  };
  readonly score: ExecutionScore;
  readonly findings: {
    readonly total: number;
    readonly open: number;
    readonly byClassification: Record<string, number>;
  };
  readonly openCapa: number;
  readonly evidenceCount: number;
  readonly pendingItems: number;
}

/**
 * Resumen de ejecución (AUDIT-003 §13): identidad, framework + versión, progreso
 * y cumplimiento, resultados por sección, resumen de hallazgos, CAPA abiertas,
 * conteo de evidencia y pendientes. Composición de lectura, sin mutar.
 */
export async function getAuditExecutionSummary(
  organizationId: string,
  auditId: string,
): Promise<AuditExecutionSummary> {
  const prisma = getPrisma();
  const audit = await prisma.audit.findFirst({ where: { id: auditId, organizationId } });
  if (!audit) throw new AuditScoreNotFoundError();

  const score = await getAuditScore(organizationId, auditId);

  const { templateVersionId } = await loadExecutionRows(organizationId, auditId);
  let framework: AuditExecutionSummary['framework'] = {
    code: null,
    name: null,
    versionLabel: null,
    versionNumber: null,
    templateVersionId,
  };
  if (templateVersionId) {
    const version = await prisma.templateVersion.findFirst({
      where: { id: templateVersionId },
      select: {
        versionLabel: true,
        versionNumber: true,
        framework: { select: { code: true, name: true } },
      },
    });
    if (version) {
      framework = {
        code: version.framework.code,
        name: version.framework.name,
        versionLabel: version.versionLabel,
        versionNumber: version.versionNumber,
        templateVersionId,
      };
    }
  }

  const findingRows = await prisma.auditFinding.groupBy({
    by: ['classification', 'status'],
    where: { auditId, organizationId },
    _count: { _all: true },
  });
  const byClassification: Record<string, number> = {};
  let totalFindings = 0;
  let openFindings = 0;
  for (const row of findingRows) {
    byClassification[row.classification] =
      (byClassification[row.classification] ?? 0) + row._count._all;
    totalFindings += row._count._all;
    if (row.status !== 'closed' && row.status !== 'effective') openFindings += row._count._all;
  }

  const linkedCapaIds = (
    await prisma.auditFinding.findMany({
      where: { auditId, organizationId, capaId: { not: null } },
      select: { capaId: true },
    })
  )
    .map((f) => f.capaId)
    .filter((id): id is string => Boolean(id));
  let openCapa = 0;
  if (linkedCapaIds.length) {
    openCapa = await prisma.capa.count({
      where: {
        id: { in: [...new Set(linkedCapaIds)] },
        organizationId,
        status: { notIn: ['closed', 'cancelled'] },
      },
    });
  }

  const evidenceCount = await prisma.auditEvidence.count({ where: { auditId, organizationId } });

  return {
    audit: {
      id: audit.id,
      folio: audit.folio,
      title: audit.title,
      status: audit.status,
      auditType: audit.auditType,
      scope: audit.scope,
      normVersionLabel: audit.normVersionLabel,
    },
    framework,
    score,
    findings: { total: totalFindings, open: openFindings, byClassification },
    openCapa,
    evidenceCount,
    pendingItems: score.overall.pending,
  };
}

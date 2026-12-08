/**
 * AUDIT-007 — Builder del INFORME FORMAL de auditoría.
 *
 * Compone el DTO `AuditFormalReportData` (que consume el renderer puro
 * `renderAuditReportHtml`) a partir de los datos YA resueltos por el workspace de
 * ejecución y el detalle de auditoría. INTEGRIDAD HISTÓRICA: `getAuditWorkspace`
 * lee los textos del requisito desde el SNAPSHOT inmutable y la guía desde la
 * TemplateVersion EXACTA ligada; cambiar el catálogo «actual» no altera el informe.
 *
 * Aislamiento por organización (§22): `getAuditWorkspace` lanza
 * `AuditWorkspaceNotFoundError` si la auditoría no pertenece a la organización.
 * Sin N+1: reutiliza loaders en bloque + un fan-out acotado para CAPA/nombres.
 */
import { getPrisma } from './db';
import { AuditNotFoundError, getAuditDetail } from './audits';
import { AuditWorkspaceNotFoundError, getAuditWorkspace } from './audit-workspace';
import { checkFindingCapaIntegrity } from './audit-findings';
import { getOrganizationProfile } from './organization';
import {
  AUDIT_STATUS_LABEL,
  AUDIT_TYPE_LABEL,
  type AuditStatus,
} from '@/features/audits/audit-state';
import { CHECKLIST_RESULT_LABEL, type ChecklistResult } from '@/features/audits/checklist';
import {
  FINDING_CLASSIFICATION_LABEL,
  FINDING_SEVERITY_LABEL,
  FINDING_STATUS_LABEL,
  isFindingOpen,
  type FindingClassification,
  type FindingSeverity,
  type FindingStatus,
} from '@/features/audits/finding-state';
import {
  CAPA_STATUS_LABEL,
  EFFECTIVENESS_RESULT_LABEL,
  type CapaStatus,
  type EffectivenessResult,
} from '@/features/capa/capa-state';
import type { RiskLevel } from '@/features/audit-engine';
import type { AuditFormalReportData } from '@/features/audits/audit-report';

/** Estados con informe «limpio» (sin marca de agua de borrador). */
const CLEAN_STATUSES = new Set<AuditStatus>(['completed', 'closed']);

const RISK_LEVEL_LABEL: Record<RiskLevel, string> = {
  low: 'Bajo',
  moderate: 'Moderado',
  high: 'Alto',
  critical: 'Crítico',
};

const ROLE_LABEL: Record<string, string> = {
  lead: 'Auditor líder',
  auditor: 'Auditor',
  observer: 'Observador',
  technical_expert: 'Experto técnico',
  guest: 'Invitado',
};

const TYPE_LABEL = (v: string): string => AUDIT_TYPE_LABEL[v as keyof typeof AUDIT_TYPE_LABEL] ?? v;
const RESULT_LABEL = (v: string): string => CHECKLIST_RESULT_LABEL[v as ChecklistResult] ?? v;

const INTEGRITY_MESSAGE: Record<string, string> = {
  finding_without_capa: 'Un hallazgo referencia una CAPA inexistente (relación inconsistente).',
  capa_backlink_mismatch: 'Una CAPA referencia un hallazgo distinto (relación inconsistente).',
  capa_without_finding_backlink: 'Una CAPA no referencia de vuelta a su hallazgo de origen.',
  orphan_capa_backlink: 'Una CAPA referencia un hallazgo que no la referencia de vuelta.',
};

function day(d: Date | null | undefined): string | null {
  return d ? d.toISOString().slice(0, 10) : null;
}

/** Referencia legible de una evidencia (sin incrustar binarios). */
function evidenceReference(e: {
  externalRef: string | null;
  documentId: string | null;
  recordId: string | null;
  fileId: string | null;
}): string | null {
  if (e.externalRef) return e.externalRef;
  if (e.documentId) return 'Documento vinculado';
  if (e.recordId) return 'Registro vinculado';
  if (e.fileId) return 'Archivo adjunto';
  return null;
}

/**
 * Construye el informe formal de una auditoría. Lee desde los snapshots/versión
 * exacta (vía el workspace) + detalle + CAPA; nunca desde el catálogo «actual».
 */
export async function buildAuditFormalReport(
  organizationId: string,
  userId: string,
  auditId: string,
): Promise<AuditFormalReportData> {
  const prisma = getPrisma();
  // getAuditWorkspace aísla por organización (lanza si es ajena) y resuelve la
  // versión exacta, requisitos (snapshot), hallazgos, evidencia y puntuación.
  // Normalizamos el «no encontrada» a AuditWorkspaceNotFoundError para que la
  // ruta lo convierta en 404 (§22): getAuditDetail corre en paralelo y lanzaría
  // AuditNotFoundError sin envolver.
  let ws: Awaited<ReturnType<typeof getAuditWorkspace>>;
  let detail: Awaited<ReturnType<typeof getAuditDetail>>;
  let profile: Awaited<ReturnType<typeof getOrganizationProfile>>;
  let integrity: Awaited<ReturnType<typeof checkFindingCapaIntegrity>>;
  try {
    [ws, detail, profile, integrity] = await Promise.all([
      getAuditWorkspace(organizationId, userId, auditId),
      getAuditDetail(organizationId, auditId),
      getOrganizationProfile(organizationId),
      checkFindingCapaIntegrity(organizationId, auditId),
    ]);
  } catch (error) {
    if (error instanceof AuditNotFoundError || error instanceof AuditWorkspaceNotFoundError) {
      throw new AuditWorkspaceNotFoundError();
    }
    throw error;
  }

  const status = ws.audit.status as AuditStatus;
  const watermark: 'draft' | null = CLEAN_STATUSES.has(status) ? null : 'draft';

  // CAPA originadas: una consulta en bloque por los capaId de los hallazgos.
  const capaIds = ws.findings.map((f) => f.capaId).filter((x): x is string => Boolean(x));
  const findingByCapa = new Map(
    ws.findings.filter((f) => f.capaId).map((f) => [f.capaId as string, f]),
  );
  const capas = capaIds.length
    ? await prisma.capa.findMany({
        where: { organizationId, id: { in: capaIds } },
        select: {
          id: true,
          folio: true,
          status: true,
          responsibleUserId: true,
          targetDate: true,
          findingId: true,
        },
      })
    : [];
  // Última revisión de eficacia por CAPA (en bloque).
  const reviews = capaIds.length
    ? await prisma.capaEffectivenessReview.findMany({
        where: { organizationId, capaId: { in: capaIds } },
        orderBy: { createdAt: 'desc' },
        select: { capaId: true, conclusion: true },
      })
    : [];
  const effByCapa = new Map<string, string>();
  for (const r of reviews) if (!effByCapa.has(r.capaId)) effByCapa.set(r.capaId, r.conclusion);

  // Nombres de usuarios en bloque (responsables de CAPA + autor de evidencia).
  const ownerIds = [
    ...new Set(
      [...capas.map((c) => c.responsibleUserId), ...ws.evidence.map((e) => e.capturedBy)].filter(
        (x): x is string => Boolean(x),
      ),
    ),
  ];
  const ownerNames = ownerIds.length
    ? new Map(
        (
          await prisma.user.findMany({
            where: { id: { in: ownerIds } },
            select: { id: true, displayName: true, email: true },
          })
        ).map((u) => [u.id, u.displayName ?? u.email]),
      )
    : new Map<string, string>();

  const capaById = new Map(capas.map((c) => [c.id, c]));
  const inconsistentCapaIds = new Set<string>();
  for (const c of capas) {
    const f = findingByCapa.get(c.id);
    if (f && c.findingId && c.findingId !== f.id) inconsistentCapaIds.add(c.id);
    if (f && !c.findingId) inconsistentCapaIds.add(c.id);
  }

  const allReqs = ws.sections.flatMap((s) => s.requirements);

  // Observaciones por sección (clasificación 'observation').
  const obsBySection = new Map<string, number>();
  for (const f of ws.findings) {
    if (f.classification === 'observation' && f.sectionCode) {
      obsBySection.set(f.sectionCode, (obsBySection.get(f.sectionCode) ?? 0) + 1);
    }
  }

  const overall = ws.score?.overall ?? null;

  const data: AuditFormalReportData = {
    organizationName: profile.name,
    organizationLogoUrl: profile.logoSource,
    watermark,
    generatedAtLabel: new Date().toISOString().slice(0, 10),
    audit: {
      folio: ws.audit.folio,
      title: ws.audit.title,
      auditTypeLabel: TYPE_LABEL(ws.audit.auditType),
      statusLabel: AUDIT_STATUS_LABEL[status] ?? ws.audit.statusLabel,
      objective: detail.audit.objective,
      scope: detail.audit.scope ?? ws.audit.scope,
      criteria: detail.audit.criteria,
      area: ws.audit.area,
      process: ws.audit.process,
      siteName: ws.audit.siteName,
      leadAuditorName: ws.audit.leadAuditorName,
      plannedDate: ws.audit.plannedDate,
      startedAt: ws.audit.startedAt,
      endedAt: ws.audit.endedAt,
      frameworkName: ws.framework.name,
      frameworkCode: ws.framework.code,
      versionLabel: ws.framework.versionLabel,
    },
    team: detail.team.map((t) => ({
      name: t.name,
      roleLabel: t.role ? (ROLE_LABEL[t.role] ?? t.role) : null,
      area: t.area,
    })),
    summary: {
      hasCompliance: ws.hasCompliance,
      progressPct: overall?.progressPct ?? 0,
      compliancePct: overall?.compliancePct ?? null,
      requirements: ws.totals.requirements,
      evaluated: overall?.evaluated ?? 0,
      // AUDIT-009: `pending` del MISMO motor de score que `evaluated`/`notApplicable`
      // (no el conteo crudo de `no_evaluado`), para que evaluados+pendientes+NA
      // cuadren con el total aun con estados `verificacion_campo`/`evidencia_insuficiente`.
      pending: overall?.pending ?? ws.totals.pending,
      notApplicable: overall?.notApplicable ?? 0,
      conforming: overall?.conforming ?? 0,
      partial: overall?.partial ?? 0,
      nonConforming: overall?.nonConforming ?? 0,
      criticalUnmet: overall?.criticalUnmet ?? 0,
      riskLabel: overall?.riskLevel ? RISK_LEVEL_LABEL[overall.riskLevel] : null,
    },
    sections: ws.sections.map((sec) => {
      const sc = sec.score?.score ?? null;
      const code = sec.code ?? '—';
      return {
        code,
        title: sec.title ?? '',
        requirements: sec.requirements.length,
        evaluated:
          sc?.evaluated ?? sec.requirements.filter((r) => r.result !== 'no_evaluado').length,
        pending: sc?.pending ?? sec.requirements.filter((r) => r.result === 'no_evaluado').length,
        compliancePct: sc?.compliancePct ?? null,
        nonConforming:
          sc?.nonConforming ?? sec.requirements.filter((r) => r.result === 'no_conforme').length,
        observations: obsBySection.get(code) ?? 0,
      };
    }),
    requirements: allReqs.map((r) => ({
      sectionCode: r.sectionCode ?? '—',
      code: r.requirementCode,
      title: r.requirementTitle,
      resultLabel: RESULT_LABEL(r.result),
      comment: r.comment,
      foundEvidence: r.foundEvidence,
      fieldVerification: r.fieldVerificationRequired,
      lastEvaluatedAt: r.lastEvaluatedAt,
      lastEvaluatedBy: r.lastEvaluatedBy,
    })),
    findings: ws.findings.map((f) => {
      const capa = f.capaId ? capaById.get(f.capaId) : null;
      return {
        folio: f.folio,
        requirementCode: f.requirementCode,
        classificationLabel:
          FINDING_CLASSIFICATION_LABEL[f.classification as FindingClassification] ??
          f.classification,
        severityLabel: FINDING_SEVERITY_LABEL[f.severity as FindingSeverity] ?? f.severity,
        description: f.description,
        objectiveEvidence: f.objectiveEvidence,
        statusLabel: FINDING_STATUS_LABEL[f.status as FindingStatus] ?? f.status,
        capaFolio: capa?.folio ?? null,
        capaStatusLabel: capa
          ? (CAPA_STATUS_LABEL[capa.status as CapaStatus] ?? capa.status)
          : null,
      };
    }),
    evidence: ws.evidence.map((e) => ({
      typeLabel: e.evidenceType,
      description: e.description,
      source: e.source,
      requirementCode: e.requirementCode,
      reference: evidenceReference(e),
      // AUDIT-009: el autor (capturedBy) SÍ se persiste; se resuelve su nombre en
      // bloque junto a los responsables de CAPA (sin consulta extra, sin migración).
      addedBy: e.capturedBy ? (ownerNames.get(e.capturedBy) ?? null) : null,
      addedAt: e.createdAt.slice(0, 10),
    })),
    capas: capas.map((c) => ({
      capaFolio: c.folio,
      findingFolio: findingByCapa.get(c.id)?.folio ?? null,
      statusLabel: CAPA_STATUS_LABEL[c.status as CapaStatus] ?? c.status,
      ownerName: c.responsibleUserId ? (ownerNames.get(c.responsibleUserId) ?? null) : null,
      dueDate: day(c.targetDate),
      effectivenessLabel: effByCapa.has(c.id)
        ? (EFFECTIVENESS_RESULT_LABEL[effByCapa.get(c.id) as EffectivenessResult] ??
          effByCapa.get(c.id)!)
        : null,
      inconsistent: inconsistentCapaIds.has(c.id),
    })),
    conclusions: {
      executiveSummary: detail.audit.executiveSummary,
      conclusion: detail.audit.conclusion,
      followUpRequired: Boolean(detail.audit.followUpRequired),
    },
    openItemsNote:
      ws.findings.some((f) => isFindingOpen(f.status as FindingStatus)) ||
      capas.some((c) => c.status !== 'closed' && c.status !== 'cancelled'),
    integrityWarnings: [
      ...new Set(
        integrity.map(
          (i) => INTEGRITY_MESSAGE[i.issue] ?? 'Relación hallazgo↔CAPA inconsistente.',
        ),
      ),
    ],
  };

  return data;
}

/**
 * AUDIT-005 — Loader compuesto del WORKSPACE DE EJECUCIÓN de auditoría (lectura).
 *
 * Compone, en pocas consultas en bloque (sin N+1), todo lo que el workspace
 * universal necesita para una auditoría: identidad/encabezado, puntuación
 * (progreso ≠ cumplimiento) global y por sección, requisitos agrupados por sección
 * con su guía rica, hallazgos, evidencia, pendientes, permisos y transiciones de
 * estado válidas.
 *
 * Fuente de verdad = servidor/dominio (AUDIT-001..004). Este módulo NO recalcula
 * reglas: reutiliza getAuditDetail, getExecutionData, getAuditExecutionSummary y el
 * motor de scoring. INTEGRIDAD HISTÓRICA (AUDIT-003/005 §42): los textos del
 * requisito provienen del snapshot; la GUÍA rica se lee de la TemplateVersion
 * EXACTA ligada (publicada e inmutable por triggers), nunca del catálogo «actual».
 */

import { getPrisma } from './db';
import {
  AuditNotFoundError,
  AuditPreparationIntegrityError,
  getAuditDetail,
  getExecutionData,
  getUserAuditContext,
} from './audits';
import { AuditScoreNotFoundError, getAuditExecutionSummary } from './audit-scoring';
import {
  readRequirementGuidance,
  type ExecutionScore,
  type RequirementGuidance,
  type SectionScore,
} from '@/features/audit-engine';
import {
  AUDIT_STATUSES,
  AUDIT_STATUS_LABEL,
  canTransitionAudit,
  type AuditStatus,
} from '@/features/audits/audit-state';
import {
  capaEligibility,
  isFindingOpen,
  type FindingClassification,
  type FindingStatus,
} from '@/features/audits/finding-state';

export class AuditWorkspaceNotFoundError extends Error {
  constructor() {
    super('Auditoría no encontrada.');
    this.name = 'AuditWorkspaceNotFoundError';
  }
}

export interface WorkspaceRequirement {
  readonly snapshotId: string;
  readonly checklistItemId: string | null;
  readonly sectionCode: string | null;
  readonly sectionTitle: string | null;
  readonly requirementCode: string;
  readonly requirementTitle: string;
  /** Resumen del requisito (snapshot.requirementText = description/summary del paquete). */
  readonly summary: string | null;
  readonly isCritical: boolean;
  readonly result: string;
  readonly comment: string | null;
  readonly foundEvidence: string | null;
  readonly fieldVerificationRequired: boolean;
  readonly privateNotes: string | null;
  readonly evidenceCount: number;
  readonly findingCount: number;
  /** Última evaluación (cambio de resultado): marca temporal y autor, o null. */
  readonly lastEvaluatedAt: string | null;
  readonly lastEvaluatedBy: string | null;
  /** Guía rica de la versión EXACTA ligada (inmutable). */
  readonly guidance: RequirementGuidance;
}

export interface WorkspaceSection {
  readonly code: string | null;
  readonly title: string | null;
  readonly requirements: readonly WorkspaceRequirement[];
  readonly score: SectionScore | null;
}

export interface WorkspaceFinding {
  readonly id: string;
  readonly folio: string;
  readonly title: string;
  readonly description: string | null;
  readonly objectiveEvidence: string | null;
  readonly classification: string;
  readonly severity: string;
  readonly status: string;
  readonly capaId: string | null;
  readonly requirementCode: string | null;
  readonly sectionCode: string | null;
  readonly createdAt: string;
  /** Política de elegibilidad para CAPA (universal, no normativa). */
  readonly capaEligibility: 'required' | 'optional' | 'not_applicable';
}

/** Alerta de consistencia derivada de datos reales (AUDIT-006 §17). */
export interface WorkspaceAttention {
  readonly kind:
    | 'nc_without_finding'
    | 'nc_without_capa'
    | 'finding_without_evidence'
    | 'open_finding_on_closed_audit';
  readonly message: string;
  readonly findingId: string | null;
  readonly requirementCode: string | null;
}

/** Resumen de hallazgos del workspace (AUDIT-006 §16). */
export interface WorkspaceFindingSummary {
  readonly total: number;
  readonly open: number;
  readonly withCapa: number;
  /** No conformidades (mayor/menor) sin CAPA vinculada. */
  readonly ncWithoutCapa: number;
  readonly byClassification: Readonly<Record<string, number>>;
}

export interface WorkspaceEvidence {
  readonly id: string;
  readonly evidenceType: string;
  readonly description: string;
  readonly source: string | null;
  readonly createdAt: string;
  readonly requirementCode: string | null;
  readonly sectionCode: string | null;
  readonly documentId: string | null;
  readonly recordId: string | null;
  readonly fileId: string | null;
  readonly externalRef: string | null;
  readonly capturedBy: string | null;
}

export interface WorkspaceTransition {
  readonly to: AuditStatus;
  readonly label: string;
}

export interface AuditWorkspaceData {
  readonly audit: {
    readonly id: string;
    readonly folio: string;
    readonly title: string;
    readonly status: AuditStatus;
    readonly statusLabel: string;
    readonly auditType: string;
    readonly scope: string | null;
    readonly area: string | null;
    readonly process: string | null;
    readonly siteName: string | null;
    readonly leadAuditorName: string | null;
    readonly plannedDate: string | null;
    readonly startedAt: string | null;
    readonly endedAt: string | null;
    readonly normVersionLabel: string | null;
    readonly conclusion: string | null;
    readonly readOnly: boolean;
  };
  readonly framework: {
    readonly code: string | null;
    readonly name: string | null;
    readonly versionLabel: string | null;
    readonly templateVersionId: string | null;
  };
  /** Preparada = tiene snapshots/checklist; si no, el workspace muestra el estado de preparación. */
  readonly prepared: boolean;
  /** Puntuación compuesta; null si no preparada o si hay error de integridad. */
  readonly score: ExecutionScore | null;
  readonly hasCompliance: boolean;
  readonly sections: readonly WorkspaceSection[];
  readonly findings: readonly WorkspaceFinding[];
  readonly findingSummary: WorkspaceFindingSummary;
  /** Alertas de consistencia (NC sin hallazgo, NC sin CAPA, etc.), sin inventar. */
  readonly attention: readonly WorkspaceAttention[];
  readonly evidence: readonly WorkspaceEvidence[];
  readonly totals: {
    readonly requirements: number;
    readonly pending: number;
    readonly openFindings: number;
    readonly openCapa: number;
    readonly evidence: number;
  };
  readonly perms: { readonly canAct: boolean };
  readonly availableTransitions: readonly WorkspaceTransition[];
  /** Mensaje si la preparación está corrupta (integridad); el workspace lo muestra sin puntuar. */
  readonly integrityError: string | null;
}

/**
 * Compone el workspace de una auditoría. Lanza AuditWorkspaceNotFoundError si no
 * existe o no pertenece a la organización (aislamiento por organización vía
 * loadScoped en getAuditDetail/getExecutionData).
 */
export async function getAuditWorkspace(
  organizationId: string,
  userId: string,
  auditId: string,
): Promise<AuditWorkspaceData> {
  const prisma = getPrisma();

  let detail: Awaited<ReturnType<typeof getAuditDetail>>;
  let exec: Awaited<ReturnType<typeof getExecutionData>>;
  try {
    [detail, exec] = await Promise.all([
      getAuditDetail(organizationId, auditId),
      getExecutionData(organizationId, auditId),
    ]);
  } catch (error) {
    if (error instanceof AuditNotFoundError) throw new AuditWorkspaceNotFoundError();
    throw error;
  }

  const ctx = await getUserAuditContext(organizationId, userId, auditId);
  const prepared = exec.rows.length > 0;
  const templateVersionId = detail.audit.templateVersionId;

  // Puntuación compuesta (progreso ≠ cumplimiento). Si la preparación está
  // corrupta, no se puntúa: se expone el error y el workspace sigue navegable.
  let score: ExecutionScore | null = null;
  let hasCompliance = false;
  let integrityError: string | null = null;
  let openCapa = 0;
  let frameworkCode: string | null = null;
  let frameworkName: string | null = null;
  let frameworkVersionLabel: string | null = detail.audit.normVersionLabel;
  if (prepared) {
    try {
      const summary = await getAuditExecutionSummary(organizationId, auditId);
      score = summary.score;
      hasCompliance = summary.score.hasCompliance;
      openCapa = summary.openCapa;
      frameworkCode = summary.framework.code;
      frameworkName = summary.framework.name;
      frameworkVersionLabel = summary.framework.versionLabel ?? frameworkVersionLabel;
    } catch (error) {
      if (error instanceof AuditPreparationIntegrityError) {
        integrityError = `La preparación de la auditoría no es íntegra (${error.reason}); corrige la preparación antes de puntuar.`;
      } else if (error instanceof AuditScoreNotFoundError) {
        throw new AuditWorkspaceNotFoundError();
      } else {
        throw error;
      }
    }
  }

  // Guía rica de la versión EXACTA ligada (inmutable): una sola consulta.
  const guidanceByCode = new Map<string, RequirementGuidance>();
  if (templateVersionId) {
    const reqs = await prisma.templateRequirement.findMany({
      where: { templateVersionId },
      select: { code: true, guidance: true },
    });
    for (const r of reqs) guidanceByCode.set(r.code, readRequirementGuidance(r.guidance));
  }

  // Hallazgos y evidencia en bloque, mapeados a requisito vía snapshot/checklist.
  const snapshotToCode = new Map(exec.rows.map((r) => [r.snapshotId, r.requirementCode]));
  const snapshotToSection = new Map(exec.rows.map((r) => [r.snapshotId, r.sectionCode]));
  const itemToSnapshot = new Map(
    exec.rows
      .filter((r) => r.checklistItemId)
      .map((r) => [r.checklistItemId as string, r.snapshotId]),
  );

  const [findingRows, evidenceRows] = await Promise.all([
    prisma.auditFinding.findMany({
      where: { auditId, organizationId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        folio: true,
        title: true,
        description: true,
        objectiveEvidence: true,
        classification: true,
        severity: true,
        status: true,
        capaId: true,
        snapshotId: true,
        createdAt: true,
      },
    }),
    prisma.auditEvidence.findMany({
      where: { auditId, organizationId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        evidenceType: true,
        description: true,
        source: true,
        createdAt: true,
        checklistItemId: true,
        snapshotId: true,
        documentId: true,
        interviewId: true,
        fileId: true,
        externalRef: true,
        capturedBy: true,
      },
    }),
  ]);

  const findingCountByCode = new Map<string, number>();
  const findings: WorkspaceFinding[] = findingRows.map((f) => {
    const code = f.snapshotId ? (snapshotToCode.get(f.snapshotId) ?? null) : null;
    if (code) findingCountByCode.set(code, (findingCountByCode.get(code) ?? 0) + 1);
    return {
      id: f.id,
      folio: f.folio,
      title: f.title,
      description: f.description,
      objectiveEvidence: f.objectiveEvidence,
      classification: f.classification,
      severity: f.severity,
      status: f.status,
      capaId: f.capaId,
      requirementCode: code,
      sectionCode: f.snapshotId ? (snapshotToSection.get(f.snapshotId) ?? null) : null,
      createdAt: f.createdAt.toISOString(),
      capaEligibility: capaEligibility(f.classification as FindingClassification),
    };
  });

  const evidence: WorkspaceEvidence[] = evidenceRows.map((e) => {
    const snapshotId =
      e.snapshotId ?? (e.checklistItemId ? itemToSnapshot.get(e.checklistItemId) : undefined);
    return {
      id: e.id,
      evidenceType: e.evidenceType,
      description: e.description,
      source: e.source,
      createdAt: e.createdAt.toISOString(),
      requirementCode: snapshotId ? (snapshotToCode.get(snapshotId) ?? null) : null,
      sectionCode: snapshotId ? (snapshotToSection.get(snapshotId) ?? null) : null,
      documentId: e.documentId,
      recordId: null,
      fileId: e.fileId,
      externalRef: e.externalRef,
      capturedBy: e.capturedBy,
    };
  });

  // Última evaluación por requisito (evento de cambio de resultado): en bloque,
  // sin N+1 (una consulta de historial + una de nombres).
  const itemIds = exec.rows.map((r) => r.checklistItemId).filter((x): x is string => Boolean(x));
  const lastEvalByItem = new Map<string, { at: string; by: string | null }>();
  if (itemIds.length) {
    const hist = await prisma.auditRequirementHistory.findMany({
      where: {
        auditId,
        organizationId,
        event: 'requirement.result',
        checklistItemId: { in: itemIds },
      },
      orderBy: { createdAt: 'desc' },
      select: { checklistItemId: true, actorUserId: true, createdAt: true },
    });
    const actorIds = new Set<string>();
    for (const h of hist) {
      if (h.checklistItemId && !lastEvalByItem.has(h.checklistItemId)) {
        lastEvalByItem.set(h.checklistItemId, {
          at: h.createdAt.toISOString(),
          by: h.actorUserId,
        });
        if (h.actorUserId) actorIds.add(h.actorUserId);
      }
    }
    if (actorIds.size) {
      const users = await prisma.user.findMany({
        where: { id: { in: [...actorIds] } },
        select: { id: true, displayName: true, email: true },
      });
      const nameById = new Map(users.map((u) => [u.id, u.displayName ?? u.email]));
      for (const [k, v] of lastEvalByItem) {
        lastEvalByItem.set(k, { at: v.at, by: v.by ? (nameById.get(v.by) ?? null) : null });
      }
    }
  }

  // Requisitos con guía; agrupados por sección preservando orden de snapshot.
  const sectionScoreByCode = new Map((score?.sections ?? []).map((s) => [s.code, s]));
  const sectionOrder: string[] = [];
  const sectionMap = new Map<string, WorkspaceSection & { requirements: WorkspaceRequirement[] }>();
  for (const r of exec.rows) {
    const key = r.sectionCode ?? '—';
    if (!sectionMap.has(key)) {
      sectionOrder.push(key);
      sectionMap.set(key, {
        code: r.sectionCode,
        title: r.sectionTitle,
        requirements: [],
        score: sectionScoreByCode.get(r.sectionCode) ?? null,
      });
    }
    sectionMap.get(key)!.requirements.push({
      snapshotId: r.snapshotId,
      checklistItemId: r.checklistItemId,
      sectionCode: r.sectionCode,
      sectionTitle: r.sectionTitle,
      requirementCode: r.requirementCode,
      requirementTitle: r.requirementTitle,
      summary: r.requirementText,
      isCritical: r.isCritical,
      result: r.result,
      comment: r.comment,
      foundEvidence: r.foundEvidence,
      fieldVerificationRequired: r.fieldVerificationRequired,
      privateNotes: r.privateNotes,
      evidenceCount: r.evidenceCount,
      findingCount: findingCountByCode.get(r.requirementCode) ?? 0,
      lastEvaluatedAt: r.checklistItemId
        ? (lastEvalByItem.get(r.checklistItemId)?.at ?? null)
        : null,
      lastEvaluatedBy: r.checklistItemId
        ? (lastEvalByItem.get(r.checklistItemId)?.by ?? null)
        : null,
      guidance: guidanceByCode.get(r.requirementCode) ?? {},
    });
  }
  const sections: WorkspaceSection[] = sectionOrder.map((k) => sectionMap.get(k)!);

  const status = detail.audit.status as AuditStatus;
  const availableTransitions: WorkspaceTransition[] = AUDIT_STATUSES.filter((t) =>
    canTransitionAudit(status, t),
  ).map((t) => ({ to: t, label: AUDIT_STATUS_LABEL[t] }));

  const pending = exec.rows.filter((r) => r.result === 'no_evaluado').length;
  const openFindings = findings.filter((f) => isFindingOpen(f.status as FindingStatus)).length;

  // Resumen de hallazgos (§16) — recuentos deterministas sobre datos cargados.
  const byClassification: Record<string, number> = {};
  for (const f of findings)
    byClassification[f.classification] = (byClassification[f.classification] ?? 0) + 1;
  const ncWithoutCapa = findings.filter(
    (f) => f.capaEligibility === 'required' && !f.capaId,
  ).length;
  const findingSummary: WorkspaceFindingSummary = {
    total: findings.length,
    open: openFindings,
    withCapa: findings.filter((f) => f.capaId).length,
    ncWithoutCapa,
    byClassification,
  };

  // Alertas de consistencia (§17) — SOLO sobre hechos reales, nunca inventadas.
  const attention: WorkspaceAttention[] = [];
  const auditClosed = detail.audit.readOnly;
  // (a) Requisito «No cumple» sin ningún hallazgo registrado (§5/§23).
  for (const r of exec.rows) {
    if (r.result === 'no_conforme' && (findingCountByCode.get(r.requirementCode) ?? 0) === 0) {
      attention.push({
        kind: 'nc_without_finding',
        message: `Requisito ${r.requirementCode}: no cumple sin hallazgo registrado.`,
        findingId: null,
        requirementCode: r.requirementCode,
      });
    }
  }
  for (const f of findings) {
    // (b) No conformidad (mayor/menor) sin CAPA vinculada.
    if (f.capaEligibility === 'required' && !f.capaId && isFindingOpen(f.status as FindingStatus)) {
      attention.push({
        kind: 'nc_without_capa',
        message: `Hallazgo ${f.folio}: no conformidad sin CAPA.`,
        findingId: f.id,
        requirementCode: f.requirementCode,
      });
    }
    // (c) Hallazgo sin evidencia objetiva registrada.
    if (!f.objectiveEvidence?.trim()) {
      attention.push({
        kind: 'finding_without_evidence',
        message: `Hallazgo ${f.folio}: sin evidencia objetiva registrada.`,
        findingId: f.id,
        requirementCode: f.requirementCode,
      });
    }
    // (d) Hallazgo abierto en una auditoría cerrada/solo lectura.
    if (auditClosed && isFindingOpen(f.status as FindingStatus)) {
      attention.push({
        kind: 'open_finding_on_closed_audit',
        message: `Hallazgo ${f.folio}: abierto con la auditoría cerrada.`,
        findingId: f.id,
        requirementCode: f.requirementCode,
      });
    }
  }

  return {
    audit: {
      id: detail.audit.id,
      folio: detail.audit.folio,
      title: detail.audit.title,
      status,
      statusLabel: AUDIT_STATUS_LABEL[status] ?? status,
      auditType: detail.audit.auditType,
      scope: detail.audit.scope,
      area: detail.audit.area,
      process: detail.audit.process,
      siteName: detail.audit.siteName,
      leadAuditorName: detail.audit.leadAuditorName,
      plannedDate: detail.audit.plannedDate,
      startedAt: detail.audit.startedAt,
      endedAt: detail.audit.endedAt,
      normVersionLabel: detail.audit.normVersionLabel,
      conclusion: detail.audit.conclusion,
      readOnly: detail.audit.readOnly,
    },
    framework: {
      code: frameworkCode,
      name: frameworkName,
      versionLabel: frameworkVersionLabel,
      templateVersionId,
    },
    prepared,
    score,
    hasCompliance,
    sections,
    findings,
    findingSummary,
    attention,
    evidence,
    totals: {
      requirements: exec.rows.length,
      pending,
      openFindings,
      openCapa,
      evidence: evidence.length,
    },
    perms: { canAct: ctx.canAct && !detail.audit.readOnly },
    availableTransitions,
    integrityError,
  };
}

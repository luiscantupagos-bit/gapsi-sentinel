/**
 * ADAPTERS / SELECTORS PUROS (AUDIT-001).
 *
 * Transforman FORMAS YA OBTENIDAS de los modelos existentes (Prisma) hacia los
 * contratos universales del Audit Engine. NO ejecutan consultas: reciben filas ya
 * leídas por los servicios (`src/server/*`) y las normalizan. Así el motor se
 * prueba sin BD y la capa de persistencia sigue siendo la existente.
 *
 * Los tipos `*Row` describen el subconjunto de campos que el adapter consume (no
 * reemplazan a los tipos de Prisma).
 */

import { type RequirementDefinition } from './framework-package';
import { type RequirementEvaluation } from './contracts';
import { type RequirementEvaluationInput } from './scoring';

/** Subconjunto de `AuditRequirementSnapshot` que el adapter consume. */
export interface RequirementSnapshotRow {
  readonly id: string;
  readonly sectionCode?: string | null;
  readonly sectionTitle?: string | null;
  readonly requirementCode: string;
  readonly requirementTitle: string;
  readonly requirementText?: string | null;
  readonly isCritical: boolean;
  readonly criteria?: string | null;
  readonly sequence: number;
  readonly config?: unknown;
}

/**
 * Mapea un snapshot inmutable de requisito a la definición universal. La identidad
 * lógica es el `id` del snapshot (estable e inmutable dentro de la auditoría).
 */
export function snapshotToRequirementDefinition(
  snapshot: RequirementSnapshotRow,
): RequirementDefinition {
  return {
    logicalId: snapshot.id,
    sectionLogicalId: snapshot.sectionCode ?? 'sin-seccion',
    code: snapshot.requirementCode,
    title: snapshot.requirementTitle,
    position: snapshot.sequence,
    requirementText: snapshot.requirementText ?? undefined,
    auditGuidance: snapshot.criteria ?? undefined,
    critical: snapshot.isCritical,
  };
}

/** Subconjunto de `TemplateRequirement` (+ código de sección) que consume el adapter. */
export interface TemplateRequirementRow {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly description?: string | null;
  readonly isCritical: boolean;
  readonly position: number;
}

/**
 * Mapea un requisito del CATÁLOGO a la definición universal. Nota: el catálogo
 * actual (`template_requirements`) NO persiste los campos ricos de guía
 * (expectedEvidence, commonGaps, auditQuestions, …); quedan `undefined` hasta el
 * enriquecimiento propuesto en AUDIT-002 (ver AUDIT-SCHEMA-GAP).
 */
export function templateRequirementToDefinition(
  row: TemplateRequirementRow,
  sectionLogicalId: string,
): RequirementDefinition {
  return {
    logicalId: row.id,
    sectionLogicalId,
    code: row.code,
    title: row.title,
    position: row.position,
    summary: row.description ?? undefined,
    critical: row.isCritical,
  };
}

/** Subconjunto de `AuditChecklistItem` (+ snapshot) que consume el adapter. */
export interface ChecklistItemRow {
  readonly snapshotId: string;
  readonly result: string;
  readonly comment?: string | null;
  readonly updatedBy?: string | null;
  readonly updatedAt?: Date | string | null;
}

/** Mapea un ítem de checklist a la evaluación universal (entidad ≠ hallazgo). */
export function checklistItemToEvaluation(item: ChecklistItemRow): RequirementEvaluation {
  const evaluatedAt =
    item.updatedAt instanceof Date ? item.updatedAt.toISOString() : (item.updatedAt ?? undefined);
  return {
    requirementLogicalId: item.snapshotId,
    status: item.result,
    observations: item.comment ?? undefined,
    evaluatedBy: item.updatedBy ?? undefined,
    evaluatedAt: evaluatedAt ?? undefined,
  };
}

/**
 * Combina snapshots (peso/criticidad) con ítems de checklist (estado) para
 * alimentar el motor de scoring. Los snapshots sin ítem se tratan como el estado
 * `pendingStatus` (por defecto "no_evaluado").
 */
export function toScoringInputs(
  snapshots: readonly RequirementSnapshotRow[],
  items: readonly ChecklistItemRow[],
  opts?: {
    readonly pendingStatus?: string;
    readonly weightOf?: (s: RequirementSnapshotRow) => number;
  },
): RequirementEvaluationInput[] {
  const pendingStatus = opts?.pendingStatus ?? 'no_evaluado';
  const weightOf = opts?.weightOf ?? (() => 1);
  const resultBySnapshot = new Map(items.map((i) => [i.snapshotId, i.result]));
  return snapshots.map((s) => ({
    requirementLogicalId: s.id,
    weight: weightOf(s),
    isCritical: s.isCritical,
    status: resultBySnapshot.get(s.id) ?? pendingStatus,
  }));
}

/**
 * EJECUCIÓN UNIVERSAL DE AUDITORÍA (AUDIT-003) — dominio puro, determinista.
 *
 * Puente entre la EVALUACIÓN persistida (`AuditChecklistItem.result` sobre
 * `AuditRequirementSnapshot`) y el motor de scoring configurable de AUDIT-001
 * (`computeAuditScore` + `ScoringConfig`). No toca BD ni UI.
 *
 * Decisiones:
 *  - Los códigos de resultado del checklist (`conforme`, `parcial`, `no_conforme`,
 *    `no_aplica`, `no_evaluado`, `evidencia_insuficiente`, `verificacion_campo`)
 *    SON los códigos de estado del scoring: el mapeo es IDENTIDAD. La
 *    `ScoringConfig` importada declara el comportamiento de cada uno.
 *  - Peso por requisito = 1 (ponderación uniforme): los snapshots no capturan un
 *    peso por requisito; el cumplimiento es el promedio ponderado por estado.
 *  - `no_score` (sin config de scoring): se calcula SÓLO progreso; el cumplimiento
 *    queda en null (no se inventa). Nunca se asume ISO.
 *  - Progreso ≠ cumplimiento (ver `scoring.ts`): se preservan separados.
 */

import {
  computeAuditScore,
  type AuditScore,
  type RequirementEvaluationInput,
  type ScoringConfig,
} from './scoring';
import { type NotApplicablePolicy } from './contracts';

/** Peso uniforme por requisito (los snapshots no modelan un peso por requisito). */
export const DEFAULT_REQUIREMENT_WEIGHT = 1;

/**
 * Política de "No aplica" por defecto del Audit Engine: exige justificación.
 * `decidedBy` y `date` los aporta el servidor (actor + marca de tiempo); el
 * `reason` lo captura el evaluador. Nunca se permite un NA silencioso.
 */
export const DEFAULT_NOT_APPLICABLE_POLICY: NotApplicablePolicy = {
  requireJustification: true,
  requiredFields: ['reason'],
};

/** Resultado que cuenta como "pendiente" bajo `no_score` (sin config). */
export const NO_SCORE_PENDING_RESULTS: readonly string[] = ['no_evaluado'];

/** Fila de ejecución: un requisito evaluado (o no) de una auditoría. */
export interface ExecutionEvaluationRow {
  readonly requirementLogicalId: string;
  readonly sectionCode: string | null;
  readonly sectionTitle: string | null;
  readonly isCritical: boolean;
  /** Código de resultado del checklist (= estado de scoring). */
  readonly result: string;
  /** Peso opcional; por defecto `DEFAULT_REQUIREMENT_WEIGHT`. */
  readonly weight?: number;
}

/** Resultado de cumplimiento por sección. */
export interface SectionScore {
  readonly code: string | null;
  readonly title: string | null;
  readonly score: AuditScore;
}

/** Resultado de ejecución: global + por sección, con el método efectivo. */
export interface ExecutionScore {
  readonly method: ScoringConfig['method'];
  readonly overall: AuditScore;
  readonly sections: readonly SectionScore[];
  /** true si el método produce cumplimiento (no `no_score` y con base puntuable). */
  readonly hasCompliance: boolean;
}

/** Convierte filas de ejecución en entradas del motor de scoring. */
export function toEvaluationInputs(
  rows: readonly ExecutionEvaluationRow[],
): RequirementEvaluationInput[] {
  return rows.map((r) => ({
    requirementLogicalId: r.requirementLogicalId,
    weight: typeof r.weight === 'number' && r.weight > 0 ? r.weight : DEFAULT_REQUIREMENT_WEIGHT,
    isCritical: r.isCritical,
    status: r.result,
  }));
}

/**
 * Calcula un `AuditScore` SÓLO de progreso (sin cumplimiento), para `no_score`.
 * Pendiente = resultados en `NO_SCORE_PENDING_RESULTS`; el resto cuenta como
 * evaluado. El cumplimiento queda null (no se inventa).
 */
function progressOnlyScore(rows: readonly ExecutionEvaluationRow[]): AuditScore {
  const total = rows.length;
  const pending = rows.filter((r) => NO_SCORE_PENDING_RESULTS.includes(r.result)).length;
  const notApplicable = rows.filter((r) => r.result === 'no_aplica').length;
  const evaluated = total - pending;
  const progressPct = total === 0 ? 0 : Math.round((evaluated / total) * 100 * 100) / 100;
  return {
    method: 'no_score',
    total,
    evaluated,
    pending,
    notApplicable,
    progressPct,
    scoredCount: 0,
    numerator: 0,
    denominator: 0,
    compliancePct: null,
    conforming: 0,
    partial: 0,
    nonConforming: 0,
    criticalUnmet: 0,
    passed: null,
    points: null,
    riskLevel: null,
  };
}

/** Puntúa un conjunto de filas con la config dada (respeta `no_score`). */
function scoreRows(rows: readonly ExecutionEvaluationRow[], config: ScoringConfig): AuditScore {
  if (config.method === 'no_score') return progressOnlyScore(rows);
  return computeAuditScore(toEvaluationInputs(rows), config);
}

/**
 * Calcula el resultado de ejecución (global + por sección) de una auditoría a
 * partir de sus filas y la `ScoringConfig` de la versión. PURO y determinista.
 *
 * Para métodos con cumplimiento, delega en `computeAuditScore`, que lanza
 * `ScoringConfigError` si un resultado usa un estado no declarado en la config
 * (falla ruidosa, nunca silenciosa). Para `no_score`, sólo progreso.
 */
export function computeExecutionScore(
  rows: readonly ExecutionEvaluationRow[],
  config: ScoringConfig,
): ExecutionScore {
  const overall = scoreRows(rows, config);
  // Agrupa por sección preservando el orden de aparición.
  const order: string[] = [];
  const groups = new Map<string, { title: string | null; rows: ExecutionEvaluationRow[] }>();
  for (const r of rows) {
    const key = r.sectionCode ?? '∅';
    if (!groups.has(key)) {
      groups.set(key, { title: r.sectionTitle, rows: [] });
      order.push(key);
    }
    groups.get(key)!.rows.push(r);
  }
  const sections: SectionScore[] = order.map((key) => {
    const g = groups.get(key)!;
    return {
      code: key === '∅' ? null : key,
      title: g.title,
      score: scoreRows(g.rows, config),
    };
  });
  return {
    method: config.method,
    overall,
    sections,
    hasCompliance: overall.compliancePct !== null,
  };
}

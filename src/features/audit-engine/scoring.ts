/**
 * MOTOR DE SCORING UNIVERSAL Y CONFIGURABLE (dominio puro, determinista).
 *
 * AUDIT-001 — Audit Engine. Este motor NO está acoplado a ISO 9001 ni a ningún
 * marco concreto: recibe una CONFIGURACIÓN de scoring (estrategia + comportamiento
 * por estado) y una lista de evaluaciones de requisito, y devuelve dos magnitudes
 * SEPARADAS:
 *
 *   - PROGRESO     = requisitos evaluados / total (avance del trabajo).
 *   - CUMPLIMIENTO = puntaje / base puntuable evaluada (resultado normativo).
 *
 * Progreso y cumplimiento NUNCA se mezclan (ver §16 del encargo). Un estado
 * "No aplica" se EXCLUYE del denominador de cumplimiento; un estado "pendiente"
 * (no evaluado) se excluye del cumplimiento pero cuenta como pendiente en el
 * progreso.
 *
 * La regla concreta "conforme=1 · parcial=0.5 · no conforme=0" NO vive aquí: es
 * una CONFIGURACIÓN (ver `fixtures.ts`), no una regla global del motor.
 *
 * Sin BD, sin UI, sin dependencias. No constituye certificación.
 */

export const SCORING_METHODS = [
  'weighted_status',
  'pass_fail',
  'points',
  'percentage',
  'no_score',
] as const;
export type ScoringMethod = (typeof SCORING_METHODS)[number];

/**
 * Comportamiento de un estado de evaluación dentro del cálculo:
 * - `scored`: entra al denominador de cumplimiento con `fraction` en [0,1].
 * - `excluded`: "No aplica" — fuera del denominador; cuenta como decidido.
 * - `pending`: "No evaluado" — fuera del cumplimiento; cuenta como pendiente.
 */
export type StatusBehavior =
  | { readonly kind: 'scored'; readonly fraction: number }
  | { readonly kind: 'excluded' }
  | { readonly kind: 'pending' };

export interface RiskBands {
  /** % de cumplimiento mínimo para riesgo bajo (p. ej. 90). */
  readonly low: number;
  /** % mínimo para riesgo moderado (p. ej. 75). */
  readonly moderate: number;
  /** % mínimo para riesgo alto (p. ej. 50); por debajo, crítico. */
  readonly high: number;
}

export interface ScoringConfig {
  readonly method: ScoringMethod;
  /** Mapa estado→comportamiento. Debe ser total respecto a los estados usados. */
  readonly statuses: Readonly<Record<string, StatusBehavior>>;
  /** Para `pass_fail`: % de cumplimiento mínimo para "aprobado". */
  readonly passThreshold?: number;
  /** Bandas de riesgo opcionales; si se omiten, `riskLevel` es null. */
  readonly riskBands?: RiskBands;
  /**
   * Un requisito crítico con fracción por debajo de este umbral eleva el riesgo
   * a `high` como mínimo. Por defecto 1 (cualquier incumplimiento parcial).
   */
  readonly criticalRaisesRiskBelow?: number;
}

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface RequirementEvaluationInput {
  /** Identidad lógica estable del requisito (para trazabilidad). */
  readonly requirementLogicalId: string;
  /** Peso (ponderación o puntos). Debe ser > 0 para puntuar. */
  readonly weight: number;
  readonly isCritical: boolean;
  /** Código de estado; debe existir en `config.statuses`. */
  readonly status: string;
}

export interface AuditScore {
  readonly method: ScoringMethod;
  // --- Progreso ---
  readonly total: number;
  readonly evaluated: number;
  readonly pending: number;
  readonly notApplicable: number;
  readonly progressPct: number;
  // --- Cumplimiento ---
  readonly scoredCount: number;
  readonly numerator: number;
  readonly denominator: number;
  /** % de cumplimiento, o null si no hay base puntuable (o método no_score). */
  readonly compliancePct: number | null;
  readonly conforming: number;
  readonly partial: number;
  readonly nonConforming: number;
  readonly criticalUnmet: number;
  /** Sólo para `pass_fail`: aprobado según `passThreshold`. */
  readonly passed: boolean | null;
  /** Sólo para `points`: puntos obtenidos / máximos. */
  readonly points: { readonly obtained: number; readonly max: number } | null;
  readonly riskLevel: RiskLevel | null;
}

export class ScoringConfigError extends Error {
  constructor(public readonly issues: string[]) {
    super(issues.join(' '));
    this.name = 'ScoringConfigError';
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function isScoringMethod(v: unknown): v is ScoringMethod {
  return typeof v === 'string' && (SCORING_METHODS as readonly string[]).includes(v);
}

/** Valida una configuración de scoring. Devuelve lista de problemas (vacía = válida). */
export function validateScoringConfig(config: ScoringConfig): string[] {
  const issues: string[] = [];
  if (!isScoringMethod(config.method)) {
    issues.push(`Método de scoring inválido: ${String(config.method)}.`);
  }
  const entries = Object.entries(config.statuses ?? {});
  if (config.method !== 'no_score' && entries.length === 0) {
    issues.push('La configuración de scoring no define estados.');
  }
  for (const [code, behavior] of entries) {
    if (!behavior || typeof behavior !== 'object') {
      issues.push(`Estado "${code}" sin comportamiento válido.`);
      continue;
    }
    if (behavior.kind === 'scored') {
      if (typeof behavior.fraction !== 'number' || Number.isNaN(behavior.fraction)) {
        issues.push(`Estado "${code}": fracción no numérica.`);
      } else if (behavior.fraction < 0 || behavior.fraction > 1) {
        issues.push(`Estado "${code}": fracción ${behavior.fraction} fuera de [0,1].`);
      }
    } else if (behavior.kind !== 'excluded' && behavior.kind !== 'pending') {
      issues.push(`Estado "${code}": tipo de comportamiento desconocido.`);
    }
  }
  if (config.method === 'pass_fail') {
    const t = config.passThreshold;
    if (typeof t !== 'number' || t < 0 || t > 100) {
      issues.push('pass_fail requiere passThreshold en [0,100].');
    }
    for (const [code, behavior] of entries) {
      if (behavior.kind === 'scored' && behavior.fraction !== 0 && behavior.fraction !== 1) {
        issues.push(`pass_fail: estado "${code}" debe ser 0 o 1 (es ${behavior.fraction}).`);
      }
    }
  }
  if (config.riskBands) {
    const { low, moderate, high } = config.riskBands;
    if (!(low >= moderate && moderate >= high)) {
      issues.push('riskBands deben cumplir low ≥ moderate ≥ high.');
    }
  }
  return issues;
}

export function assertScoringConfig(config: ScoringConfig): void {
  const issues = validateScoringConfig(config);
  if (issues.length) throw new ScoringConfigError(issues);
}

/** Resuelve la banda de riesgo a partir del % y de los críticos incumplidos. */
export function resolveRiskLevel(
  compliancePct: number | null,
  criticalUnmet: number,
  bands?: RiskBands,
): RiskLevel | null {
  if (compliancePct === null || !bands) return null;
  let level: RiskLevel =
    compliancePct >= bands.low
      ? 'low'
      : compliancePct >= bands.moderate
        ? 'moderate'
        : compliancePct >= bands.high
          ? 'high'
          : 'critical';
  if (criticalUnmet > 0 && (level === 'low' || level === 'moderate')) {
    level = 'high';
  }
  return level;
}

/**
 * Calcula progreso y cumplimiento de una auditoría (o sección) a partir de las
 * evaluaciones y una configuración. PURO y determinista.
 *
 * Lanza `ScoringConfigError` si la configuración es inválida o si una evaluación
 * usa un estado no declarado en la configuración (falla ruidosa, nunca silenciosa).
 */
export function computeAuditScore(
  items: readonly RequirementEvaluationInput[],
  config: ScoringConfig,
): AuditScore {
  assertScoringConfig(config);

  const criticalBelow = config.criticalRaisesRiskBelow ?? 1;

  let evaluated = 0;
  let pending = 0;
  let notApplicable = 0;
  let scoredCount = 0;
  let numerator = 0;
  let denominator = 0;
  let conforming = 0;
  let partial = 0;
  let nonConforming = 0;
  let criticalUnmet = 0;

  for (const item of items) {
    const behavior = config.statuses[item.status];
    if (!behavior) {
      throw new ScoringConfigError([
        `Estado "${item.status}" (requisito ${item.requirementLogicalId}) no está declarado en la configuración.`,
      ]);
    }

    if (behavior.kind === 'pending') {
      pending += 1;
      continue;
    }

    // Todo lo que no es pendiente cuenta como "evaluado" (incluye No aplica).
    evaluated += 1;

    if (behavior.kind === 'excluded') {
      notApplicable += 1;
      continue;
    }

    // scored
    const weight = item.weight > 0 ? item.weight : 0;
    const fraction = behavior.fraction;
    scoredCount += 1;
    numerator += weight * fraction;
    denominator += weight;

    if (fraction >= 1) {
      conforming += 1;
    } else if (fraction > 0) {
      partial += 1;
    } else {
      nonConforming += 1;
    }
    if (item.isCritical && fraction < criticalBelow) {
      criticalUnmet += 1;
    }
  }

  const total = items.length;
  const progressPct = total === 0 ? 0 : round2((evaluated / total) * 100);

  const hasBasis = denominator > 0 && config.method !== 'no_score';
  const compliancePct = hasBasis ? round2((numerator / denominator) * 100) : null;

  const passed =
    config.method === 'pass_fail'
      ? compliancePct !== null && compliancePct >= (config.passThreshold ?? 100)
      : null;

  const points =
    config.method === 'points' ? { obtained: round2(numerator), max: round2(denominator) } : null;

  return {
    method: config.method,
    total,
    evaluated,
    pending,
    notApplicable,
    progressPct,
    scoredCount,
    numerator: round2(numerator),
    denominator: round2(denominator),
    compliancePct,
    conforming,
    partial,
    nonConforming,
    criticalUnmet,
    passed,
    points,
    riskLevel: resolveRiskLevel(compliancePct, criticalUnmet, config.riskBands),
  };
}

/**
 * PLATFORM-UX-REDESIGN fase 1 — view-model PURO de indicadores (KPI). Deriva, a partir del
 * cómputo existente del motor de KPI (`computeKpi`/`computeTrend`), los datos de presentación que
 * necesita el rediseño: condición de meta, promedio del periodo, dirección y favorabilidad de la
 * tendencia, tono de estado. No consulta datos ni inventa reglas: sólo formatea/deriva lo que ya
 * existe. Determinista y testeable.
 */

export type IndicatorTone = 'success' | 'warning' | 'danger' | 'neutral';
export type TrendFavor = 'favorable' | 'adverse' | 'neutral';

const STATUS_TONE: Record<string, IndicatorTone> = {
  on_target: 'success',
  warning: 'warning',
  off_target: 'danger',
  no_data: 'neutral',
};

/** Tono semántico del estado del KPI (on_target/warning/off_target/no_data). */
export function indicatorStatusTone(status: string): IndicatorTone {
  return STATUS_TONE[status] ?? 'neutral';
}

/** Comparador de la meta según la dirección deseada: ≥ (mayor), ≤ (menor), = (objetivo). */
export function targetComparator(direction: string): string {
  if (direction === 'higher') return '≥';
  if (direction === 'lower') return '≤';
  return '=';
}

/** Condición de meta legible, p. ej. «≤ 5» o «≥ 90 %». `null` si no hay meta definida. */
export function targetCondition(
  target: number | null | undefined,
  direction: string,
  unit?: string | null,
): string | null {
  if (target === null || target === undefined) return null;
  const u = unit && unit.trim() ? ` ${unit.trim()}` : '';
  return `${targetComparator(direction)} ${target}${u}`;
}

/** Promedio de los valores no nulos de la serie; `null` si no hay datos. Redondeo a 1 decimal. */
export function seriesAverage(series: { value: number | null }[]): number | null {
  const vals = series.map((s) => s.value).filter((v): v is number => v !== null && v !== undefined);
  if (!vals.length) return null;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Math.round(avg * 10) / 10;
}

/** Número de periodos con dato (para «Promedio de N periodos»). */
export function periodsWithData(series: { value: number | null }[]): number {
  return series.filter((s) => s.value !== null && s.value !== undefined).length;
}

/**
 * ¿La tendencia es favorable, adversa o neutra según la dirección deseada?
 * increasing+higher o decreasing+lower = favorable; lo contrario = adversa; stable/insufficient o
 * dirección `target` = neutra (no se puede afirmar sin contexto).
 */
export function trendFavor(trendDirection: string, desiredDirection: string): TrendFavor {
  if (trendDirection === 'stable' || trendDirection === 'insufficient') return 'neutral';
  if (desiredDirection === 'target') return 'neutral';
  const better =
    (trendDirection === 'increasing' && desiredDirection === 'higher') ||
    (trendDirection === 'decreasing' && desiredDirection === 'lower');
  const worse =
    (trendDirection === 'increasing' && desiredDirection === 'lower') ||
    (trendDirection === 'decreasing' && desiredDirection === 'higher');
  if (better) return 'favorable';
  if (worse) return 'adverse';
  return 'neutral';
}

/** Flecha unicode para la dirección de la tendencia. */
export function trendArrow(trendDirection: string): string {
  if (trendDirection === 'increasing') return '↑';
  if (trendDirection === 'decreasing') return '↓';
  if (trendDirection === 'stable') return '→';
  return '·';
}

/** Valor formateado con unidad, o «Sin dato» cuando es null. */
export function formatValue(value: number | null | undefined, unit?: string | null): string {
  if (value === null || value === undefined) return 'Sin dato';
  const u = unit && unit.trim() ? ` ${unit.trim()}` : '';
  return `${value}${u}`;
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireServerSession } from '@/server/session';
import { getKpiDefinition, computeKpiView } from '@/server/kpis';
import { loadUnifiedEvents } from '@/server/analytics';
import { memberDirectory } from '@/server/haccp';
import {
  MEASURE_LABEL,
  PERIOD_LABEL,
  SOURCE_LABEL,
  KPI_STATUS_LABEL,
  DIRECTION_LABEL,
  TREND_LABEL,
} from '@/features/analytics/labels';
import {
  indicatorStatusTone,
  targetCondition,
  seriesAverage,
  periodsWithData,
  trendFavor,
  trendArrow,
  formatValue,
} from '@/features/analytics/indicator-view';
import { PageHeader, SectionCard } from '../../_components/ui';
import {
  InteractiveCard,
  StatusBadge,
  MetricTrend,
  IndicatorChart,
} from '../../_components/ui-kit';
import { AnalyticsActionForm } from '../../analytics/_components/AnalyticsActionForm';
import { recomputeKpiAction } from '../../analytics/actions';

/**
 * PLATFORM-UX-REDESIGN fase 1 — detalle de indicador: valor/meta/promedio/tendencia, gráfica
 * temporal con línea de meta (+ tabla accesible), definición (dirección, frecuencia, responsable)
 * y trazabilidad de la fuente. Datos reales del motor KPI.
 */
export default async function KpiDetailPage({ params }: { params: Promise<{ kpiId: string }> }) {
  const session = await requireServerSession();
  const { kpiId } = await params;
  const def = await getKpiDefinition(session.organizationId, kpiId);
  if (!def) notFound();

  const events = await loadUnifiedEvents(session.organizationId);
  const { computation: c, trend } = computeKpiView(def, events);

  const target = def.target != null ? Number(def.target) : null;
  const tone = indicatorStatusTone(c.overall.status);
  const avg = seriesAverage(c.series);
  const nPeriods = periodsWithData(c.series);
  const cond = targetCondition(target, def.desiredDirection, def.unit);
  const favor = trendFavor(trend.direction, def.desiredDirection);

  let ownerName: string | null = null;
  if (def.responsibleUserId) {
    const dir = await memberDirectory(session.organizationId);
    ownerName = dir.get(def.responsibleUserId) ?? null;
  }

  return (
    <main className="container">
      <p>
        <Link href="/dashboard/kpis">← Volver a indicadores</Link>
      </p>
      <PageHeader
        title={def.name}
        subtitle={def.description ?? undefined}
        actions={
          <AnalyticsActionForm
            action={recomputeKpiAction}
            hidden={{ kpiId: def.id }}
            button="Recalcular"
            variant="ghost"
          />
        }
      />

      {/* Resumen del indicador */}
      <div className="ui-summary-grid" style={{ marginBottom: 'var(--space-5)' }}>
        <InteractiveCard tone={tone}>
          <p className="ui-kpi__direction">
            <span className="mono">{def.code}</span> ·{' '}
            {DIRECTION_LABEL[def.desiredDirection] ?? def.desiredDirection}
          </p>
          <p className="ui-kpi__value">{formatValue(c.overall.value, def.unit)}</p>
          <StatusBadge tone={tone}>{KPI_STATUS_LABEL[c.overall.status]}</StatusBadge>
        </InteractiveCard>
        <InteractiveCard>
          <p className="ui-kpi__direction">Meta</p>
          <p className="ui-kpi__value">{cond ?? 'No configurada'}</p>
          <span className="muted">{DIRECTION_LABEL[def.desiredDirection] ?? ''}</span>
        </InteractiveCard>
        <InteractiveCard>
          <p className="ui-kpi__direction">Promedio ({nPeriods} per.)</p>
          <p className="ui-kpi__value">
            {avg !== null ? `${avg}${def.unit ? ` ${def.unit}` : ''}` : 'Sin dato'}
          </p>
          <span className="muted">Periodos con dato</span>
        </InteractiveCard>
        <InteractiveCard>
          <p className="ui-kpi__direction">Tendencia</p>
          <p className="ui-kpi__value" style={{ fontSize: 'var(--text-xl)' }}>
            <MetricTrend
              arrow={trendArrow(trend.direction)}
              label={(TREND_LABEL[trend.direction] ?? trend.direction).replace(/[↑↓→]/g, '').trim()}
              favor={favor}
            />
          </p>
          {trend.percentChange !== null && trend.direction !== 'insufficient' ? (
            <span className="muted">
              {trend.absoluteChange} ({trend.percentChange}%) 1.º→último
            </span>
          ) : (
            <span className="muted">Datos insuficientes</span>
          )}
        </InteractiveCard>
      </div>

      <SectionCard title="Evolución del indicador">
        <IndicatorChart
          points={c.series.map((s) => ({ label: s.label, value: s.value }))}
          target={target}
          unit={def.unit}
        />
        {/* Tabla accesible (no depender sólo de la gráfica) */}
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Periodo</th>
                <th>Valor</th>
                <th>Eventos</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {c.series.map((s) => (
                <tr key={s.label}>
                  <td>{s.label}</td>
                  <td>{s.value ?? 'Sin dato'}</td>
                  <td>{s.count}</td>
                  <td>
                    <span className={`badge badge--${s.status}`}>{KPI_STATUS_LABEL[s.status]}</span>
                  </td>
                </tr>
              ))}
              {c.series.length === 0 && (
                <tr>
                  <td colSpan={4} className="muted">
                    Sin periodos con datos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {trend.direction !== 'insufficient' && trend.percentChange !== null && (
          <p className="muted">Una tendencia señala dónde mirar; no implica causa.</p>
        )}
      </SectionCard>

      <div className="dash-grid dash-grid--2">
        <SectionCard title="Definición">
          <ul className="def-list">
            <li>
              <span>Dirección deseada</span>
              <strong>{DIRECTION_LABEL[def.desiredDirection] ?? def.desiredDirection}</strong>
            </li>
            <li>
              <span>Medida</span>
              <strong>
                {MEASURE_LABEL[def.measure] ?? def.measure}
                {def.measureField ? ` · ${def.measureField}` : ''}
              </strong>
            </li>
            <li>
              <span>Frecuencia</span>
              <strong>{PERIOD_LABEL[def.period] ?? def.period}</strong>
            </li>
            <li>
              <span>Responsable</span>
              <strong>{ownerName ?? 'No configurado'}</strong>
            </li>
            <li>
              <span>Unidad</span>
              <strong>{def.unit ?? 'No aplica'}</strong>
            </li>
          </ul>
        </SectionCard>

        <SectionCard title="Trazabilidad de la fuente">
          <ul className="def-list">
            <li>
              <span>Fuente</span>
              <strong>{SOURCE_LABEL[def.source] ?? def.source}</strong>
            </li>
            <li>
              <span>Eventos considerados</span>
              <strong>{c.totalEvents}</strong>
            </li>
            <li>
              <span>Cálculo</span>
              <strong>{MEASURE_LABEL[def.measure] ?? def.measure}</strong>
            </li>
          </ul>
          <p className="muted">
            El valor se calcula en vivo a partir de los eventos de «
            {SOURCE_LABEL[def.source] ?? def.source}».{' '}
            <Link href="/dashboard/analytics?tab=tendencias">Ver datos fuente en analítica</Link>.
          </p>
          {c.insufficientData && (
            <p className="msg msg--error">
              Datos insuficientes para un resultado confiable. Registra o clasifica más eventos.
            </p>
          )}
        </SectionCard>
      </div>
    </main>
  );
}

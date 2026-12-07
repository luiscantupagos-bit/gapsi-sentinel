import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { listKpisWithComputation } from '@/server/kpis';
import { KPI_STATUS_LABEL, DIRECTION_LABEL, TREND_LABEL } from '@/features/analytics/labels';
import {
  indicatorStatusTone,
  targetCondition,
  seriesAverage,
  periodsWithData,
  trendFavor,
  trendArrow,
  formatValue,
} from '@/features/analytics/indicator-view';
import { PageHeader, StatCard } from '../_components/ui';
import { KpiCard, AlertList, EmptyState, type AlertItem } from '../_components/ui-kit';
import { AnalyticsActionForm } from '../analytics/_components/AnalyticsActionForm';
import { recomputeKpiAction } from '../analytics/actions';

/**
 * PLATFORM-UX-REDESIGN fase 1 — Indicadores rediseñados: grid de tarjetas con valor, meta,
 * dirección, promedio, tendencia y sparkline; panel «Requiere atención» para los fuera de meta.
 * Toda la tarjeta es clickeable hacia el detalle. Datos 100% reales (motor KPI existente).
 */
export default async function KpisPage() {
  const session = await requireServerSession();
  const kpis = await listKpisWithComputation(session.organizationId);

  const offTarget = kpis.filter((k) => k.computation.overall.status === 'off_target').length;
  const warning = kpis.filter((k) => k.computation.overall.status === 'warning').length;
  const noData = kpis.filter((k) => k.computation.insufficientData).length;

  const alerts: AlertItem[] = kpis
    .filter(
      (k) =>
        k.computation.overall.status === 'off_target' || k.computation.overall.status === 'warning',
    )
    .sort((a) => (a.computation.overall.status === 'off_target' ? -1 : 1))
    .map((k) => ({
      id: k.definition.id,
      tone: indicatorStatusTone(k.computation.overall.status),
      title: `${k.definition.name}`,
      detail: `${KPI_STATUS_LABEL[k.computation.overall.status]} · ${formatValue(k.computation.overall.value, k.definition.unit)}`,
      href: `/dashboard/kpis/${k.definition.id}`,
      meta: k.definition.code,
    }));

  return (
    <main className="container">
      <PageHeader
        title="Indicadores"
        subtitle="Supervisa el desempeño de tus procesos y el cumplimiento de tus metas."
        actions={
          <div className="page-head__actions">
            <AnalyticsActionForm
              action={recomputeKpiAction}
              button="Recalcular todo"
              variant="ghost"
            />
            <Link className="button button--primary" href="/dashboard/kpis/new">
              Nuevo indicador
            </Link>
          </div>
        }
      />

      <div className="statcard-row">
        <StatCard label="Indicadores activos" value={kpis.length} />
        <StatCard
          label="Fuera de meta"
          value={offTarget}
          tone={offTarget > 0 ? 'danger' : 'success'}
        />
        <StatCard label="En alerta" value={warning} tone={warning > 0 ? 'warning' : 'default'} />
        <StatCard label="Sin dato" value={noData} tone={noData > 0 ? 'warning' : 'default'} />
      </div>

      {alerts.length > 0 && (
        <section className="sectioncard" style={{ marginBottom: 'var(--space-5)' }}>
          <div className="sectioncard__head">
            <h2>Requiere atención</h2>
            <Link href="/dashboard/analytics" className="muted">
              Ver analítica
            </Link>
          </div>
          <div className="sectioncard__body">
            <AlertList items={alerts} emptyLabel="Todos los indicadores en meta." />
          </div>
        </section>
      )}

      {kpis.length === 0 ? (
        <EmptyState
          title="Aún no hay indicadores."
          hint="Crea el primero con el constructor para empezar a medir tus procesos."
        />
      ) : (
        <div className="ui-kpi-grid">
          {kpis.map(({ definition: d, computation: c, trend }) => {
            const target = d.target != null ? Number(d.target) : null;
            const avg = seriesAverage(c.series);
            const nPeriods = periodsWithData(c.series);
            const sparkValues = c.series
              .filter((s) => s.value !== null)
              .map((s) => s.value as number);
            return (
              <KpiCard
                key={d.id}
                href={`/dashboard/kpis/${d.id}`}
                code={d.code}
                name={d.name}
                valueText={formatValue(c.overall.value, d.unit)}
                tone={indicatorStatusTone(c.overall.status)}
                statusLabel={KPI_STATUS_LABEL[c.overall.status] ?? c.overall.status}
                directionLabel={DIRECTION_LABEL[d.desiredDirection] ?? null}
                targetCondition={targetCondition(target, d.desiredDirection, d.unit)}
                averageText={
                  avg !== null
                    ? `Promedio ${nPeriods} per.: ${avg}${d.unit ? ` ${d.unit}` : ''}`
                    : null
                }
                trend={{
                  arrow: trendArrow(trend.direction),
                  label: (TREND_LABEL[trend.direction] ?? trend.direction)
                    .replace(/[↑↓→]/g, '')
                    .trim(),
                  favor: trendFavor(trend.direction, d.desiredDirection),
                }}
                sparkValues={sparkValues}
                sparkTarget={target}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}

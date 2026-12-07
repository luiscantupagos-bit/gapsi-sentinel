import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { getCapaAlerts, getCapaDashboard, getCapaLanding } from '@/server/capa';
import {
  CAPA_STATUS_LABEL,
  CAPA_SOURCE_TYPE_LABEL,
  type CapaStatus,
  type CapaSourceType,
} from '@/features/capa/capa-state';
import { PageHeader } from '../_components/ui';
import {
  MetricCard,
  AlertList,
  DistributionBar,
  RankedBars,
  RelatedEntityLink,
  EmptyState,
  type AlertItem,
  type UiTone,
  type DistributionSegment,
  type RankedBarItem,
} from '../_components/ui-kit';

/** Tono por etapa del flujo CAPA (el estado ES la etapa; D0-D8 es una lente de reporte, no dato). */
const STATUS_TONE: Record<string, UiTone> = {
  draft: 'neutral',
  reported: 'info',
  containment: 'warning',
  under_investigation: 'info',
  action_plan: 'info',
  in_implementation: 'warning',
  effectiveness_review: 'info',
  closed: 'success',
  cancelled: 'neutral',
};

/** Etiqueta en español de los eventos del historial CAPA (actividad reciente). */
const EVENT_LABEL: Record<string, string> = {
  created: 'CAPA creada',
  reported: 'Reportada',
  responsible_assigned: 'Responsable asignado',
  status_changed: 'Cambio de estado',
  containment_added: 'Contención registrada',
  investigation_updated: 'Investigación actualizada',
  root_cause_concluded: 'Causa raíz concluida',
  action_created: 'Acción creada',
  action_updated: 'Acción actualizada',
  evidence_added: 'Evidencia agregada',
  effectiveness_evaluated: 'Eficacia evaluada',
  closed: 'Cerrada',
  reopened: 'Reabierta',
  cancelled: 'Cancelada',
};

export default async function CapaLandingPage() {
  const session = await requireServerSession();
  const [alerts, dash, landing] = await Promise.all([
    getCapaAlerts(session.organizationId),
    getCapaDashboard(session.organizationId),
    getCapaLanding(session.organizationId),
  ]);

  const metrics: { label: string; value: React.ReactNode; href?: string; tone?: UiTone }[] = [
    { label: 'Abiertas', value: alerts.open, href: '/dashboard/capa/list' },
    {
      label: 'Vencidas',
      value: alerts.overdue,
      href: '/dashboard/capa/list?overdue=1',
      tone: alerts.overdue > 0 ? 'danger' : undefined,
    },
    { label: 'Cerradas este mes', value: landing.closedThisMonth, tone: 'success' },
    {
      label: 'Eficacia verificada',
      value:
        landing.efficacy.rate != null ? (
          `${landing.efficacy.rate}%`
        ) : (
          <span className="muted">Sin verificaciones</span>
        ),
      tone: landing.efficacy.rate != null && landing.efficacy.rate >= 80 ? 'success' : undefined,
    },
    {
      label: 'Tiempo prom. de cierre',
      value:
        landing.avgCloseDays != null ? (
          `${landing.avgCloseDays} días`
        ) : (
          <span className="muted">Sin cierres</span>
        ),
    },
    {
      label: 'Recurrencia (reabiertas)',
      value: landing.recurrenceCount,
      tone: landing.recurrenceCount > 0 ? 'warning' : undefined,
    },
  ];

  const alertItems: AlertItem[] = [
    ...(alerts.overdue > 0
      ? [
          {
            id: 'overdue',
            tone: 'danger' as UiTone,
            title: 'CAPA con fecha objetivo vencida',
            detail: 'Requieren atención inmediata',
            href: '/dashboard/capa/list?overdue=1',
            meta: String(alerts.overdue),
          },
        ]
      : []),
    ...(dash.actionsOverdue > 0
      ? [
          {
            id: 'actions',
            tone: 'warning' as UiTone,
            title: 'Acciones del plan vencidas',
            detail: 'Acciones correctivas fuera de fecha',
            meta: String(dash.actionsOverdue),
          },
        ]
      : []),
    ...(alerts.pendingVerifications > 0
      ? [
          {
            id: 'verif',
            tone: 'info' as UiTone,
            title: 'Verificación de eficacia pendiente',
            detail: 'CAPA esperando verificación',
            href: '/dashboard/capa/list?status=effectiveness_review',
            meta: String(alerts.pendingVerifications),
          },
        ]
      : []),
    ...(alerts.critical > 0
      ? [
          {
            id: 'critical',
            tone: 'danger' as UiTone,
            title: 'CAPA críticas abiertas',
            detail: 'Severidad crítica sin cerrar',
            meta: String(alerts.critical),
          },
        ]
      : []),
  ];

  const byStage: DistributionSegment[] = dash.byStatus
    .filter((s) => s.count > 0)
    .map((s) => ({
      key: s.key,
      label: CAPA_STATUS_LABEL[s.key as CapaStatus] ?? s.key,
      value: s.count,
      tone: STATUS_TONE[s.key] ?? 'neutral',
    }));

  const bySource: DistributionSegment[] = landing.bySource
    .filter((s) => s.value > 0)
    .map((s, i) => ({
      key: s.key,
      label: CAPA_SOURCE_TYPE_LABEL[s.key as CapaSourceType] ?? s.key,
      value: s.value,
      tone: (['info', 'success', 'warning', 'neutral', 'danger'] as UiTone[])[i % 5] as UiTone,
    }));

  const load: RankedBarItem[] = landing.responsibleLoad.map((r) => ({
    key: r.userId,
    label: r.name,
    value: r.value,
    href: `/dashboard/capa/list?responsible=${r.userId}`,
    tone: 'info',
  }));

  return (
    <main className="container">
      <PageHeader
        title="Acciones correctivas (CAPA)"
        subtitle="Gestión del ciclo CAPA: contención, causa raíz, implementación y eficacia"
        actions={
          <div className="page-head__actions">
            <Link className="button button--ghost" href="/dashboard/capa/analysis">
              Análisis de causa
            </Link>
            <Link className="button button--ghost" href="/dashboard/capa/tasks">
              Bandeja
            </Link>
            <Link className="button button--ghost" href="/dashboard/capa/list">
              Listado
            </Link>
            <Link className="button button--primary" href="/dashboard/capa/new">
              Nueva CAPA
            </Link>
          </div>
        }
      />

      <div className="ui-metric-grid">
        {metrics.map((m) => (
          <MetricCard key={m.label} href={m.href} label={m.label} value={m.value} tone={m.tone} />
        ))}
      </div>

      <div className="landing-grid">
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Requiere atención</h2>
          <AlertList items={alertItems} emptyLabel="Sin pendientes CAPA. Todo al día." />
        </section>

        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Implementación y eficacia</h2>
          <p className="landing-panel__hint">
            El cierre de acciones (implementación) es distinto de la verificación de eficacia.
          </p>
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">{dash.actionsCompleted}</span>
              <span className="landing-metricrow__label">Acciones completadas</span>
            </div>
            <div>
              <span className="landing-metricrow__value">
                {landing.efficacy.effective}
                <span className="muted"> / {landing.efficacy.reviewed}</span>
              </span>
              <span className="landing-metricrow__label">Eficacia: eficaces / verificadas</span>
            </div>
          </div>
        </section>
      </div>

      <div className="landing-grid">
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Distribución por etapa</h2>
          <DistributionBar segments={byStage} />
        </section>
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Distribución por origen</h2>
          <DistributionBar segments={bySource} />
        </section>
      </div>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Responsables con mayor carga</h2>
          <Link className="button button--ghost" href="/dashboard/capa/list">
            Ver listado
          </Link>
        </div>
        <RankedBars items={load} emptyLabel="Sin CAPA abiertas asignadas." />
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Actividad reciente</h2>
          <Link className="button button--ghost" href="/dashboard/capa/list">
            Ver todo
          </Link>
        </div>
        {dash.recent.length === 0 ? (
          <EmptyState title="Aún no hay actividad CAPA." />
        ) : (
          <ul className="landing-activity">
            {dash.recent.map((h) => (
              <li key={h.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={`/dashboard/capa/${h.capaId}`}
                  code={h.folio}
                  label={EVENT_LABEL[h.event] ?? h.event}
                />
                <span className="landing-activity__right">
                  {h.detail ? <span className="muted">{h.detail}</span> : null}
                  <span className="landing-activity__date">{h.at}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

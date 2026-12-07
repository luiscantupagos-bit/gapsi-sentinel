import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { getTasksLanding } from '@/server/tasks';
import { TASK_STATUS_LABEL, type TaskStatus } from '@/features/tasks/task-state';
import { PageHeader } from '../_components/ui';
import {
  MetricCard,
  AlertList,
  DistributionBar,
  RankedBars,
  RelatedEntityLink,
  StatusBadge,
  EmptyState,
  type AlertItem,
  type UiTone,
  type DistributionSegment,
  type RankedBarItem,
} from '../_components/ui-kit';

/** Tono por estado de tarea para badges/distribución (el estado no es solo color). */
const STATUS_TONE: Record<string, UiTone> = {
  draft: 'neutral',
  pending: 'info',
  in_progress: 'warning',
  blocked: 'danger',
  under_review: 'info',
  completed: 'success',
  cancelled: 'neutral',
};

/** Paleta rotatoria para distribuciones sin tono semántico propio (origen). */
const ROTATE: UiTone[] = ['info', 'success', 'warning', 'neutral', 'danger'];

export default async function TasksLandingPage() {
  const session = await requireServerSession();
  const landing = await getTasksLanding(session.organizationId, session.userId);
  const s = landing.summary;

  const metrics: { label: string; value: React.ReactNode; href?: string; tone?: UiTone }[] = [
    { label: 'Abiertas', value: s.open, href: '/dashboard/tasks/list?tab=all' },
    {
      label: 'Vencidas',
      value: s.overdue,
      href: '/dashboard/tasks/list?tab=overdue',
      tone: s.overdue > 0 ? 'danger' : undefined,
    },
    {
      label: 'Para hoy',
      value: s.dueToday,
      href: '/dashboard/tasks/list?tab=due_today',
      tone: s.dueToday > 0 ? 'warning' : undefined,
    },
    {
      label: 'Próximas 7 días',
      value: s.dueSoon,
      href: '/dashboard/tasks/list?tab=due_soon',
    },
    {
      label: 'Alta prioridad',
      value: s.highPriority,
      href: '/dashboard/tasks/list?tab=high_priority',
      tone: s.highPriority > 0 ? 'warning' : undefined,
    },
    {
      label: 'Bloqueadas',
      value: s.blocked,
      href: '/dashboard/tasks/list?tab=blocked',
      tone: s.blocked > 0 ? 'danger' : undefined,
    },
  ];

  const alertItems: AlertItem[] = [
    ...(s.overdue > 0
      ? [
          {
            id: 'overdue',
            tone: 'danger' as UiTone,
            title: 'Tareas vencidas',
            detail: 'Pasaron su fecha objetivo sin cerrarse',
            href: '/dashboard/tasks/list?tab=overdue',
            meta: String(s.overdue),
          },
        ]
      : []),
    ...(s.blocked > 0
      ? [
          {
            id: 'blocked',
            tone: 'danger' as UiTone,
            title: 'Tareas bloqueadas',
            detail: 'Esperan una dependencia o decisión',
            href: '/dashboard/tasks/list?tab=blocked',
            meta: String(s.blocked),
          },
        ]
      : []),
    ...(s.dueToday > 0
      ? [
          {
            id: 'today',
            tone: 'warning' as UiTone,
            title: 'Vencen hoy',
            detail: 'Fecha objetivo para hoy',
            href: '/dashboard/tasks/list?tab=due_today',
            meta: String(s.dueToday),
          },
        ]
      : []),
    ...(s.highPriority > 0
      ? [
          {
            id: 'priority',
            tone: 'warning' as UiTone,
            title: 'Alta prioridad abierta',
            detail: 'Prioridad alta o urgente sin cerrar',
            href: '/dashboard/tasks/list?tab=high_priority',
            meta: String(s.highPriority),
          },
        ]
      : []),
  ];

  const byStatus: DistributionSegment[] = landing.byStatus
    .filter((b) => b.value > 0)
    .map((b) => ({
      key: b.key,
      label: b.label,
      value: b.value,
      tone: STATUS_TONE[b.key] ?? 'neutral',
    }));

  const byOrigin: DistributionSegment[] = landing.byOrigin
    .filter((b) => b.value > 0)
    .map((b, i) => ({
      key: b.key,
      label: b.label,
      value: b.value,
      tone: ROTATE[i % ROTATE.length] as UiTone,
    }));

  const workload: RankedBarItem[] = landing.workload.map((w) => ({
    key: w.userId,
    label: w.name,
    value: w.value,
    href: `/dashboard/tasks/list?tab=all&responsible=${w.userId}`,
    tone: 'info',
  }));

  return (
    <main className="container">
      <PageHeader
        title="Tareas"
        subtitle="Seguimiento de todas las tareas: vencidas, del día, carga por responsable y cumplimiento en tiempo."
        actions={
          <div className="page-head__actions">
            <Link className="button button--ghost" href="/dashboard/tasks/board">
              Tablero
            </Link>
            <Link className="button button--ghost" href="/dashboard/tasks/calendar">
              Calendario
            </Link>
            <Link className="button button--ghost" href="/dashboard/tasks/list">
              Listado
            </Link>
            <Link className="button button--primary" href="/dashboard/tasks/new">
              Nueva tarea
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
          <AlertList items={alertItems} emptyLabel="Sin pendientes urgentes. Todo al día." />
        </section>

        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Cumplimiento y recurrencia</h2>
          <p className="landing-panel__hint">
            El cierre en tiempo se mide solo sobre tareas nativas con fecha objetivo.
          </p>
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">
                {landing.onTime.rate != null ? (
                  `${landing.onTime.rate}%`
                ) : (
                  <span className="muted">Sin base</span>
                )}
              </span>
              <span className="landing-metricrow__label">
                Cerradas en tiempo ({landing.onTime.onTime}/{landing.onTime.completed})
              </span>
            </div>
            <div>
              <span className="landing-metricrow__value">{landing.recurrentCount}</span>
              <span className="landing-metricrow__label">Recurrentes (de programa)</span>
            </div>
          </div>
        </section>
      </div>

      <div className="landing-grid">
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Distribución por estado</h2>
          <DistributionBar segments={byStatus} />
        </section>
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Distribución por origen</h2>
          <DistributionBar segments={byOrigin} />
        </section>
      </div>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Carga por responsable</h2>
          <Link className="button button--ghost" href="/dashboard/tasks/workload">
            Ver carga de trabajo
          </Link>
        </div>
        <RankedBars items={workload} emptyLabel="Sin tareas abiertas asignadas." />
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Actividad reciente</h2>
          <Link className="button button--ghost" href="/dashboard/tasks/list?tab=all">
            Ver listado
          </Link>
        </div>
        {landing.recent.length === 0 ? (
          <EmptyState title="Aún no hay tareas nativas." />
        ) : (
          <ul className="landing-activity">
            {landing.recent.map((r) => (
              <li key={r.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={`/dashboard/tasks/${r.id}`}
                  code={r.folio}
                  label={r.title}
                />
                <span className="landing-activity__right">
                  <StatusBadge tone={STATUS_TONE[r.status] ?? 'neutral'}>
                    {TASK_STATUS_LABEL[r.status as TaskStatus] ?? r.status}
                  </StatusBadge>
                  {r.updatedAt ? (
                    <span className="landing-activity__date">{r.updatedAt}</span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

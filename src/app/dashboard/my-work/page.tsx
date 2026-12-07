import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { getMyWork } from '@/server/my-work';
import { PROJECT_STATUS_LABEL, type ProjectStatus } from '@/features/projects/project-state';
import { PageHeader } from '../_components/ui';
import {
  MetricCard,
  RelatedEntityLink,
  StatusBadge,
  EmptyState,
  type UiTone,
} from '../_components/ui-kit';

/** Tono por estado de tarea (el estado no es solo color). */
const TASK_STATUS_TONE: Record<string, UiTone> = {
  draft: 'neutral',
  pending: 'info',
  in_progress: 'warning',
  blocked: 'danger',
  under_review: 'info',
  completed: 'success',
  cancelled: 'neutral',
};
const PROJECT_STATUS_TONE: Record<string, UiTone> = {
  draft: 'neutral',
  planned: 'info',
  active: 'success',
  on_hold: 'warning',
  under_review: 'info',
  completed: 'neutral',
  cancelled: 'neutral',
};

/**
 * «Mi trabajo» (PLATFORM-UX-REDESIGN Fase 4) — vista transversal POR USUARIO, compuesta de
 * servicios existentes (tareas con scope=mine + proyectos de los que soy responsable). No duplica
 * el Centro de alertas del Panel (que es a nivel organización); aquí todo es lo asignado a mí.
 */
export default async function MyWorkPage() {
  const session = await requireServerSession();
  const mine = await getMyWork(session.organizationId, session.userId);
  const s = mine.summary;
  const myProjects = `/dashboard/projects/list?responsible=${session.userId}`;

  const metrics: { label: string; value: React.ReactNode; href?: string; tone?: UiTone }[] = [
    { label: 'Tareas abiertas (mías)', value: s.openTasks, href: '/dashboard/tasks/list?tab=mine' },
    { label: 'Mis proyectos', value: s.projects, href: myProjects },
    {
      label: 'Proyectos activos',
      value: s.activeProjects,
      href: `${myProjects}&status=active`,
      tone: s.activeProjects > 0 ? 'success' : undefined,
    },
    {
      label: 'Proyectos en riesgo',
      value: s.projectsAtRisk,
      href: `${myProjects}&risk=1`,
      tone: s.projectsAtRisk > 0 ? 'danger' : undefined,
    },
  ];

  return (
    <main className="container">
      <PageHeader
        title="Mi trabajo"
        subtitle="Tus tareas y proyectos asignados, en un solo lugar. Lo vencido primero."
        actions={
          <div className="page-head__actions">
            <Link className="button button--ghost" href="/dashboard/tasks/list?tab=mine">
              Mis tareas
            </Link>
            <Link className="button button--ghost" href={myProjects}>
              Mis proyectos
            </Link>
          </div>
        }
      />

      <div className="ui-metric-grid">
        {metrics.map((m) => (
          <MetricCard key={m.label} href={m.href} label={m.label} value={m.value} tone={m.tone} />
        ))}
      </div>

      <section className="ui-card landing-panel">
        <h2 className="landing-panel__title">Mis pendientes de tarea</h2>
        <p className="landing-panel__hint">
          Detalle de las facetas de tus tareas abiertas; la lista completa está debajo.
        </p>
        <div className="landing-metricrow">
          <div>
            <span className="landing-metricrow__value">{s.overdueTasks}</span>
            <span className="landing-metricrow__label">Vencidas</span>
          </div>
          <div>
            <span className="landing-metricrow__value">{s.dueToday}</span>
            <span className="landing-metricrow__label">Para hoy</span>
          </div>
          <div>
            <span className="landing-metricrow__value">{s.dueSoon}</span>
            <span className="landing-metricrow__label">Próximas 7 días</span>
          </div>
          <div>
            <span className="landing-metricrow__value">{s.highPriority}</span>
            <span className="landing-metricrow__label">Alta prioridad</span>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Mis tareas</h2>
          <Link className="button button--ghost" href="/dashboard/tasks/list?tab=mine">
            Ver todas mis tareas
          </Link>
        </div>
        {mine.tasks.length === 0 ? (
          <EmptyState
            title="No tienes tareas abiertas asignadas."
            hint="Buen momento para avanzar lo preventivo."
          />
        ) : (
          <ul className="landing-activity">
            {mine.tasks.map((task) => (
              <li key={task.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={task.href}
                  code={task.code}
                  label={task.projectName ? `${task.title} · ${task.projectName}` : task.title}
                />
                <span className="landing-activity__right">
                  <StatusBadge
                    tone={task.overdue ? 'danger' : (TASK_STATUS_TONE[task.status] ?? 'neutral')}
                  >
                    {task.overdue ? 'Vencida' : task.statusLabel}
                  </StatusBadge>
                  {task.targetDate ? (
                    <span className="landing-activity__date">{task.targetDate}</span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Mis proyectos</h2>
          <Link className="button button--ghost" href={myProjects}>
            Ver listado
          </Link>
        </div>
        {mine.projects.length === 0 ? (
          <EmptyState title="No eres responsable de ningún proyecto." />
        ) : (
          <ul className="landing-activity">
            {mine.projects.map((p) => (
              <li key={p.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={`/dashboard/projects/${p.id}`}
                  code={p.folio}
                  label={p.name}
                />
                <span className="landing-activity__right">
                  <StatusBadge
                    tone={p.overdue ? 'danger' : (PROJECT_STATUS_TONE[p.status] ?? 'neutral')}
                  >
                    {p.overdue
                      ? 'En riesgo'
                      : (PROJECT_STATUS_LABEL[p.status as ProjectStatus] ?? p.status)}
                  </StatusBadge>
                  <span className="landing-activity__date">{p.progress}%</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

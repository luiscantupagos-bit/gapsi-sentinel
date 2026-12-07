import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { getProjectsLanding } from '@/server/projects';
import { PROJECT_STATUS_LABEL, type ProjectStatus } from '@/features/projects/project-state';
import { PageHeader } from '../_components/ui';
import {
  MetricCard,
  AlertList,
  DistributionBar,
  ProgressMeter,
  RankedBars,
  RelatedEntityLink,
  StatusBadge,
  EmptyState,
  type AlertItem,
  type UiTone,
  type DistributionSegment,
  type RankedBarItem,
} from '../_components/ui-kit';

/** Tono por estado de proyecto (el estado no es solo color). */
const STATUS_TONE: Record<string, UiTone> = {
  draft: 'neutral',
  planned: 'info',
  active: 'success',
  on_hold: 'warning',
  under_review: 'info',
  completed: 'neutral',
  cancelled: 'neutral',
};

/** Paleta rotatoria para distribuciones sin tono semántico propio (tipo). */
const ROTATE: UiTone[] = ['info', 'success', 'warning', 'neutral', 'danger'];

export default async function ProjectsLandingPage() {
  const session = await requireServerSession();
  const landing = await getProjectsLanding(session.organizationId);
  const s = landing.summary;

  const metrics: { label: string; value: React.ReactNode; href?: string; tone?: UiTone }[] = [
    { label: 'Total', value: s.total, href: '/dashboard/projects/list' },
    {
      label: 'Activos',
      value: s.active,
      href: '/dashboard/projects/list?status=active',
      tone: s.active > 0 ? 'success' : undefined,
    },
    {
      label: 'En riesgo',
      value: s.atRisk,
      href: '/dashboard/projects/list?risk=1',
      tone: s.atRisk > 0 ? 'danger' : undefined,
    },
    { label: 'Planeados', value: s.planned, href: '/dashboard/projects/list?status=planned' },
    {
      label: 'Completados',
      value: s.completed,
      href: '/dashboard/projects/list?status=completed',
    },
    {
      label: 'Avance prom. (activos)',
      value: s.avgProgressActive != null ? `${s.avgProgressActive}%` : 'Sin base',
      href: '/dashboard/projects/list?status=active',
    },
  ];

  const alertItems: AlertItem[] = [
    ...(s.atRisk > 0
      ? [
          {
            id: 'at-risk',
            tone: 'danger' as UiTone,
            title: 'Proyectos en riesgo',
            detail: 'Activos con fecha objetivo vencida',
            href: '/dashboard/projects/list?risk=1',
            meta: String(s.atRisk),
          },
        ]
      : []),
    ...(s.overdueTasks > 0
      ? [
          {
            id: 'overdue-tasks',
            tone: 'danger' as UiTone,
            title: 'Tareas de proyecto vencidas',
            detail: 'Tareas ligadas a proyectos fuera de fecha',
            href: '/dashboard/tasks/list?tab=overdue',
            meta: String(s.overdueTasks),
          },
        ]
      : []),
    ...(s.overdueMilestones > 0
      ? [
          {
            id: 'overdue-ms',
            tone: 'warning' as UiTone,
            title: 'Hitos vencidos',
            detail: 'Hitos sin alcanzar que pasaron su fecha',
            meta: String(s.overdueMilestones),
          },
        ]
      : []),
  ];

  const byStatus: DistributionSegment[] = landing.byStatus.map((b) => ({
    key: b.key,
    label: b.label,
    value: b.value,
    tone: STATUS_TONE[b.key] ?? 'neutral',
  }));

  const byType: DistributionSegment[] = landing.byType.map((b, i) => ({
    key: b.key,
    label: b.label,
    value: b.value,
    tone: ROTATE[i % ROTATE.length] as UiTone,
  }));

  const load: RankedBarItem[] = landing.responsibleLoad.map((w) => ({
    key: w.userId,
    label: w.name,
    value: w.value,
    href: `/dashboard/projects/list?responsible=${w.userId}`,
    tone: 'info',
  }));

  return (
    <main className="container">
      <PageHeader
        title="Proyectos"
        subtitle="Iniciativas transversales: estado, avance, riesgo, hitos y carga por responsable."
        actions={
          <div className="page-head__actions">
            <Link className="button button--ghost" href="/dashboard/projects/list">
              Listado
            </Link>
            <Link className="button button--primary" href="/dashboard/projects/new">
              Nuevo proyecto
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
          <AlertList items={alertItems} emptyLabel="Sin riesgos abiertos. Todo al día." />
        </section>

        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Avance y volumen</h2>
          <p className="landing-panel__hint">
            El avance promedio se calcula solo sobre proyectos activos.
          </p>
          <ProgressMeter
            label="Avance promedio (activos)"
            value={s.avgProgressActive ?? 0}
            detail={
              s.avgProgressActive != null
                ? `${s.active} proyecto(s) activo(s)`
                : 'Sin proyectos activos con avance'
            }
          />
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">{s.openTasks}</span>
              <span className="landing-metricrow__label">Tareas de proyecto abiertas</span>
            </div>
            <div>
              <span className="landing-metricrow__value">{s.overdueTasks}</span>
              <span className="landing-metricrow__label">De ellas, vencidas</span>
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
          <h2 className="landing-panel__title">Distribución por tipo</h2>
          <DistributionBar segments={byType} />
        </section>
      </div>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Hitos próximos y vencidos</h2>
          <Link className="button button--ghost" href="/dashboard/projects/list?status=active">
            Ver proyectos activos
          </Link>
        </div>
        {landing.milestones.length === 0 ? (
          <EmptyState
            title="Sin hitos con fecha próxima o vencida."
            hint="Los hitos con fecha objetivo aparecen aquí 60 días antes de vencer."
          />
        ) : (
          <ul className="landing-activity">
            {landing.milestones.map((m) => (
              <li key={m.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={`/dashboard/projects/${m.projectId}`}
                  code={m.projectFolio ?? 'PRJ'}
                  label={m.name}
                />
                <span className="landing-activity__right">
                  <StatusBadge tone={m.overdue ? 'danger' : 'info'}>
                    {m.overdue ? 'Vencido' : 'Próximo'}
                  </StatusBadge>
                  {m.targetDate ? (
                    <span className="landing-activity__date">{m.targetDate}</span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Carga por responsable</h2>
          <Link className="button button--ghost" href="/dashboard/projects/list">
            Ver listado
          </Link>
        </div>
        <RankedBars items={load} emptyLabel="Sin proyectos abiertos asignados." />
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Proyectos recientes</h2>
          <Link className="button button--ghost" href="/dashboard/projects/list">
            Ver listado
          </Link>
        </div>
        {landing.recent.length === 0 ? (
          <EmptyState title="Aún no hay proyectos registrados." />
        ) : (
          <ul className="landing-activity">
            {landing.recent.map((r) => (
              <li key={r.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={`/dashboard/projects/${r.id}`}
                  code={r.folio}
                  label={r.name}
                />
                <span className="landing-activity__right">
                  <StatusBadge tone={STATUS_TONE[r.status] ?? 'neutral'}>
                    {PROJECT_STATUS_LABEL[r.status as ProjectStatus] ?? r.status}
                  </StatusBadge>
                  <span className="landing-activity__date">{r.progress}%</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

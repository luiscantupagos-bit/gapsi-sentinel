import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { listPrograms, getProgramsLanding } from '@/server/audit-programs';
import { getAuditPerms } from '@/server/audits';
import {
  PROGRAM_FREQUENCY_LABEL,
  programItemStatusLabel,
  type ProgramFrequency,
} from '@/features/audits/program-state';
import { PageHeader } from '../../_components/ui';
import { ProgramStatusBadge } from '../_components/AuditBits';
import {
  MetricCard,
  AlertList,
  DistributionBar,
  StatusBadge,
  RelatedEntityLink,
  EmptyState,
  type AlertItem,
  type UiTone,
  type DistributionSegment,
} from '../../_components/ui-kit';

/** Tono por estado de una ocurrencia planeada. */
const ITEM_TONE: Record<string, UiTone> = {
  planned: 'info',
  scheduled: 'info',
  executed: 'success',
  overdue: 'danger',
  rescheduled: 'warning',
  cancelled: 'neutral',
};

export default async function ProgramsLandingPage() {
  const session = await requireServerSession();
  const [programs, landing, ctx] = await Promise.all([
    listPrograms(session.organizationId),
    getProgramsLanding(session.organizationId),
    getAuditPerms(session.organizationId, session.userId),
  ]);
  const s = landing.summary;
  const perfById = new Map(landing.perProgram.map((p) => [p.id, p]));

  const metrics: { label: string; value: React.ReactNode; tone?: UiTone }[] = [
    {
      label: 'Programas activos',
      value: s.activePrograms,
      tone: s.activePrograms > 0 ? 'success' : undefined,
    },
    { label: 'Ocurrencias este mes', value: s.occurrencesThisMonth },
    {
      label: 'Cumplimiento',
      value:
        s.compliance != null ? `${s.compliance}%` : <span className="muted">Sin ocurrencias</span>,
      tone: s.compliance != null && s.compliance >= 80 ? 'success' : undefined,
    },
    { label: 'Vencidas', value: s.overdue, tone: s.overdue > 0 ? 'danger' : undefined },
    { label: 'Próximas', value: s.upcoming, tone: s.upcoming > 0 ? 'info' : undefined },
    { label: 'Ejecutadas', value: s.executed, tone: s.executed > 0 ? 'success' : undefined },
  ];

  const alerts: AlertItem[] = [
    ...(s.overdue > 0
      ? [
          {
            id: 'overdue',
            tone: 'danger' as UiTone,
            title: 'Ocurrencias vencidas',
            detail: 'Auditorías planeadas fuera de fecha',
            meta: String(s.overdue),
          },
        ]
      : []),
    ...(s.upcoming > 0
      ? [
          {
            id: 'upcoming',
            tone: 'info' as UiTone,
            title: 'Ocurrencias próximas',
            detail: 'Auditorías planeadas por ejecutar',
            meta: String(s.upcoming),
          },
        ]
      : []),
  ];

  const byStatus: DistributionSegment[] = landing.byStatus
    .filter((x) => x.value > 0)
    .map((x) => ({
      key: x.status,
      label: programItemStatusLabel(x.status),
      value: x.value,
      tone: ITEM_TONE[x.status] ?? 'neutral',
    }));

  return (
    <main className="container">
      <p>
        <Link href="/dashboard/audits">← Volver a auditorías</Link>
      </p>
      <PageHeader
        title="Programas de auditoría"
        subtitle="Planes anuales de auditoría y sus auditorías planeadas"
        actions={
          ctx.isAdmin ? (
            <Link className="button button--primary" href="/dashboard/audits/programs/new">
              Nuevo programa
            </Link>
          ) : undefined
        }
      />

      <div className="ui-metric-grid">
        {metrics.map((m) => (
          <MetricCard key={m.label} label={m.label} value={m.value} tone={m.tone} />
        ))}
      </div>

      <div className="landing-grid">
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Requiere atención</h2>
          <AlertList items={alerts} emptyLabel="Sin ocurrencias pendientes. Todo al día." />
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">{s.totalPrograms}</span>
              <span className="landing-metricrow__label">Programas totales</span>
            </div>
            <div>
              <span className="landing-metricrow__value">{s.totalItems}</span>
              <span className="landing-metricrow__label">Ocurrencias planeadas</span>
            </div>
          </div>
        </section>

        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Distribución de ocurrencias</h2>
          <DistributionBar segments={byStatus} />
        </section>
      </div>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Próximas ejecuciones</h2>
        </div>
        {landing.upcomingItems.length === 0 ? (
          <EmptyState title="No hay ocurrencias próximas planeadas." />
        ) : (
          <ul className="landing-activity">
            {landing.upcomingItems.map((i) => (
              <li key={i.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={
                    i.auditId
                      ? `/dashboard/audits/${i.auditId}`
                      : `/dashboard/audits/programs/${i.programId}`
                  }
                  code={i.programFolio}
                  label={i.title}
                />
                <span className="landing-activity__right">
                  <StatusBadge tone={ITEM_TONE[i.status] ?? 'neutral'}>
                    {programItemStatusLabel(i.status)}
                  </StatusBadge>
                  {i.plannedDate ? (
                    <span className="landing-activity__date">{i.plannedDate}</span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Todos los programas</h2>
        </div>
        {programs.length === 0 ? (
          <EmptyState title="No hay programas." />
        ) : (
          <div className="table-wrap">
            <table className="tbl-linkable">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Programa</th>
                  <th>Año</th>
                  <th>Frecuencia</th>
                  <th>Responsable</th>
                  <th>Auditorías</th>
                  <th>Cumplimiento</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {programs.map((p) => {
                  const perf = perfById.get(p.id);
                  return (
                    <tr key={p.id}>
                      <td className="mono">
                        <Link href={`/dashboard/audits/programs/${p.id}`}>{p.folio}</Link>
                      </td>
                      <td>
                        <Link href={`/dashboard/audits/programs/${p.id}`} className="tbl-title">
                          {p.name}
                        </Link>
                      </td>
                      <td>{p.year}</td>
                      <td>
                        {PROGRAM_FREQUENCY_LABEL[p.frequency as ProgramFrequency] ?? p.frequency}
                      </td>
                      <td>{p.responsibleName ?? <span className="muted">—</span>}</td>
                      <td>{p.auditCount}</td>
                      <td>
                        {perf && perf.compliance != null ? (
                          `${perf.compliance}%`
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
                        <ProgramStatusBadge status={p.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

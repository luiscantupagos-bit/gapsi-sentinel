import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { getRecordsLanding, getRecordsReadiness } from '@/server/records';
import { recordStatusLabel } from '@/features/records/record-state';
import { PageHeader } from '../_components/ui';
import { RecordsFlowGuide } from './_components/RecordsFlowGuide';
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
} from '../_components/ui-kit';

/** Tono por estado del registro (español, sin exponer el enum crudo). */
const STATUS_TONE: Record<string, UiTone> = {
  draft: 'neutral',
  in_progress: 'info',
  submitted: 'warning',
  reviewed: 'info',
  closed: 'success',
  cancelled: 'danger',
};

/** Paleta categórica para la distribución por origen (no semántica). */
const SOURCE_TONES: UiTone[] = ['info', 'success', 'warning', 'neutral', 'danger'];

/**
 * PLATFORM-UX-REDESIGN fase 2 — landing de Registros como PRIMERA CAPA (resumen, no tabla gigante):
 * volumen del mes, completitud, pendientes/cerrados/borradores (clickeables al listado filtrado),
 * evidencias, distribución por estado y por origen, y actividad reciente con folios clickeables. El
 * listado tabular completo queda como SEGUNDA CAPA (/dashboard/records/list). Reutiliza primitivas de Fase 1.
 */
export default async function RecordsLandingPage() {
  const session = await requireServerSession();
  const [landing, readiness] = await Promise.all([
    getRecordsLanding(session.organizationId),
    getRecordsReadiness(session.organizationId),
  ]);
  const s = landing.summary;
  const canCapture = readiness.formatsReady > 0;

  const metrics: { label: string; value: React.ReactNode; href?: string; tone?: UiTone }[] = [
    { label: 'Registros este mes', value: s.thisMonth, href: '/dashboard/records/list' },
    {
      label: 'Completitud',
      value:
        s.completeness != null ? (
          `${s.completeness}%`
        ) : (
          <span className="muted">Sin registros</span>
        ),
      tone: s.completeness != null && s.completeness >= 80 ? 'success' : undefined,
    },
    // DATA-GAP RECORDS-ONTIME-METRIC: sin fecha compromiso en el registro, no es computable.
    { label: 'A tiempo', value: <span className="muted">No configurado</span> },
    {
      label: 'Pendientes de revisión',
      value: s.submitted,
      href: '/dashboard/records/list?filter=submitted',
      tone: s.submitted > 0 ? 'warning' : undefined,
    },
    {
      label: 'Cerrados',
      value: s.closed,
      href: '/dashboard/records/list?filter=closed',
      tone: s.closed > 0 ? 'success' : undefined,
    },
    {
      label: 'Borradores',
      value: s.draft,
      href: '/dashboard/records/list?filter=draft',
    },
  ];

  const alerts: AlertItem[] = [
    ...(s.submitted > 0
      ? [
          {
            id: 'review',
            tone: 'warning' as UiTone,
            title: 'Registros pendientes de revisión',
            detail: 'Enviados, esperan revisión o cierre',
            href: '/dashboard/records/list?filter=submitted',
            meta: String(s.submitted),
          },
        ]
      : []),
    ...(s.draft + s.inProgress > 0
      ? [
          {
            id: 'wip',
            tone: 'info' as UiTone,
            title: 'Registros sin enviar',
            detail: 'Borradores y capturas en proceso',
            href: '/dashboard/records/list?filter=in_progress',
            meta: String(s.draft + s.inProgress),
          },
        ]
      : []),
  ];

  const byStatus: DistributionSegment[] = landing.byStatus
    .filter((x) => x.value > 0)
    .map((x) => ({
      key: x.status,
      label: recordStatusLabel(x.status),
      value: x.value,
      tone: STATUS_TONE[x.status] ?? 'neutral',
    }));

  const bySource: DistributionSegment[] = landing.bySource.map((x, i) => ({
    key: x.group,
    label: x.label,
    value: x.value,
    tone: SOURCE_TONES[i % SOURCE_TONES.length] as UiTone,
  }));

  return (
    <main className="container">
      <PageHeader
        title="Registros"
        subtitle="Captura y control de registros del Sistema de Gestión"
        actions={
          <div className="page-head__actions">
            <Link className="button button--ghost" href="/dashboard/records/list">
              Ver listado
            </Link>
            {canCapture ? (
              <Link className="button button--primary" href="/dashboard/records/list">
                Capturar registro
              </Link>
            ) : (
              <Link className="button button--primary" href="/dashboard/documents/master">
                Preparar un formato
              </Link>
            )}
          </div>
        }
      />

      <RecordsFlowGuide readiness={readiness} />

      <div className="ui-metric-grid">
        {metrics.map((m) => (
          <MetricCard key={m.label} href={m.href} label={m.label} value={m.value} tone={m.tone} />
        ))}
      </div>

      <div className="landing-grid">
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Requiere atención</h2>
          <AlertList items={alerts} emptyLabel="Sin pendientes de captura. Todo al día." />
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">{landing.evidenceCount}</span>
              <span className="landing-metricrow__label">Evidencias vinculadas</span>
            </div>
            <div>
              <span className="landing-metricrow__value">{s.total}</span>
              <span className="landing-metricrow__label">Registros totales</span>
            </div>
          </div>
        </section>

        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Distribución por estado</h2>
          <DistributionBar segments={byStatus} />
          <h3 className="landing-panel__subtitle">Por origen</h3>
          <DistributionBar segments={bySource} />
        </section>
      </div>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Actividad reciente</h2>
          <Link className="button button--ghost" href="/dashboard/records/list">
            Ver todo
          </Link>
        </div>
        {landing.recent.length === 0 ? (
          <EmptyState
            title="Aún no hay registros capturados."
            hint="Crea un registro a partir de un formato vigente con formulario diseñado."
          />
        ) : (
          <ul className="landing-activity">
            {landing.recent.map((r) => (
              <li key={r.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={`/dashboard/records/${r.id}`}
                  code={r.recordNumber}
                  label={`${r.formCode} · ${r.formTitle}`}
                />
                <span className="landing-activity__right">
                  <StatusBadge tone={STATUS_TONE[r.status] ?? 'neutral'}>
                    {recordStatusLabel(r.status)}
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

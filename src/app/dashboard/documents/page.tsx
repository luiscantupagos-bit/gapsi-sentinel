import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { getDocumentLibrary, getDocumentsLanding } from '@/server/documents';
import { PageHeader } from '../_components/ui';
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

/** Etiqueta y tono de cada estado documental (español, sin exponer el enum crudo). */
const DOC_STATUS: Record<string, { label: string; tone: UiTone }> = {
  effective: { label: 'Vigente', tone: 'success' },
  in_review: { label: 'En revisión', tone: 'info' },
  draft: { label: 'Borrador', tone: 'neutral' },
  obsolete: { label: 'Obsoleto', tone: 'danger' },
  archived: { label: 'Archivado', tone: 'neutral' },
};

function FolderIcon() {
  return (
    <svg
      className="doc-lib__folder-icon"
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </svg>
  );
}

/**
 * PLATFORM-UX-REDESIGN fase 2 — landing de Documentos como PRIMERA CAPA (resumen, no tabla gigante):
 * métricas clickeables hacia el listado maestro filtrado, panel «Requiere atención», composición
 * documental (datos reales), copias controladas, tiempo de aprobación y actividad reciente. La
 * biblioteca por áreas y el listado maestro quedan como SEGUNDA CAPA. Reutiliza primitivas de Fase 1.
 */
export default async function DocumentsLandingPage() {
  const session = await requireServerSession();
  const [{ areas }, landing] = await Promise.all([
    getDocumentLibrary(session.organizationId),
    getDocumentsLanding(session.organizationId),
  ]);
  const s = landing.summary;

  const metrics: {
    label: string;
    value: number;
    href?: string;
    context?: string;
    tone?: UiTone;
  }[] = [
    { label: 'Controlados', value: s.controlled, href: '/dashboard/documents/master' },
    {
      label: 'Vigentes',
      value: s.effective,
      href: '/dashboard/documents/master?status=effective',
      tone: 'success',
    },
    {
      label: 'En revisión',
      value: s.inReview,
      href: '/dashboard/documents/master?status=in_review',
      tone: s.inReview > 0 ? 'info' : undefined,
    },
    {
      label: 'Próximas revisiones',
      value: s.dueSoon,
      href: '/dashboard/documents/master?due=soon',
      tone: s.dueSoon > 0 ? 'warning' : undefined,
    },
    {
      label: 'Vencidos',
      value: s.overdue,
      href: '/dashboard/documents/master?due=overdue',
      tone: s.overdue > 0 ? 'danger' : undefined,
    },
    {
      label: 'Obsoletos',
      value: s.obsolete,
      href: '/dashboard/documents/master?status=obsolete',
    },
  ];

  const alerts: AlertItem[] = [
    ...(s.overdue > 0
      ? [
          {
            id: 'overdue',
            tone: 'danger' as UiTone,
            title: 'Documentos con revisión vencida',
            detail: 'Requieren revisión inmediata',
            href: '/dashboard/documents/master?due=overdue',
            meta: String(s.overdue),
          },
        ]
      : []),
    ...(s.dueSoon > 0
      ? [
          {
            id: 'soon',
            tone: 'warning' as UiTone,
            title: 'Documentos próximos a revisión',
            detail: 'Dentro de los próximos 30 días',
            href: '/dashboard/documents/master?due=soon',
            meta: String(s.dueSoon),
          },
        ]
      : []),
    ...(s.inReview > 0
      ? [
          {
            id: 'review',
            tone: 'info' as UiTone,
            title: 'Documentos en revisión/aprobación',
            detail: 'Pendientes de completar su flujo',
            href: '/dashboard/documents/master?status=in_review',
            meta: String(s.inReview),
          },
        ]
      : []),
  ];

  const distribution: DistributionSegment[] = [
    { key: 'effective', label: 'Vigentes', value: s.effective, tone: 'success' },
    { key: 'in_review', label: 'En revisión', value: s.inReview, tone: 'info' },
    { key: 'draft', label: 'Borradores', value: s.draft, tone: 'neutral' },
    { key: 'obsolete', label: 'Obsoletos', value: s.obsolete, tone: 'danger' },
  ];

  return (
    <main className="container">
      <PageHeader
        title="Documentos"
        subtitle="Control documental del Sistema de Gestión"
        actions={
          <div className="page-head__actions">
            <Link className="button button--ghost" href="/dashboard/documents/master">
              Listado maestro
            </Link>
            <Link className="button button--ghost" href="/dashboard/documents/settings">
              Configuración
            </Link>
            <Link className="button button--primary" href="/dashboard/documents/new/editor">
              Crear documento
            </Link>
          </div>
        }
      />

      <form
        method="get"
        action="/dashboard/documents/master"
        className="filters"
        aria-label="Buscar documentos"
      >
        <input
          type="search"
          name="search"
          placeholder="Buscar por código, nombre, tipo o área"
          aria-label="Buscar documentos"
        />
        <button className="button button--ghost" type="submit">
          Buscar
        </button>
      </form>

      <div className="ui-metric-grid">
        {metrics.map((m) => (
          <MetricCard key={m.label} href={m.href} label={m.label} value={m.value} tone={m.tone} />
        ))}
      </div>

      <div className="landing-grid">
        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Requiere atención</h2>
          <AlertList items={alerts} emptyLabel="Sin pendientes documentales. Todo al día." />
        </section>

        <section className="ui-card landing-panel">
          <h2 className="landing-panel__title">Composición documental</h2>
          <DistributionBar segments={distribution} />
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">
                {landing.copies.active}
                {landing.copies.pendingRecovery > 0 ? (
                  <span className="landing-metricrow__warn">
                    {' '}
                    · {landing.copies.pendingRecovery} por recuperar
                  </span>
                ) : null}
              </span>
              <span className="landing-metricrow__label">Copias controladas activas</span>
            </div>
            <div>
              <span className="landing-metricrow__value">
                {landing.approvalDays != null ? (
                  `${landing.approvalDays} días`
                ) : (
                  <span className="muted">No configurado</span>
                )}
              </span>
              <span className="landing-metricrow__label">Tiempo promedio de aprobación</span>
            </div>
          </div>
        </section>
      </div>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Actividad reciente</h2>
          <Link className="button button--ghost" href="/dashboard/documents/master?sort=updated">
            Ver todo
          </Link>
        </div>
        {landing.recent.length === 0 ? (
          <EmptyState title="Aún no hay documentos registrados." />
        ) : (
          <ul className="landing-activity">
            {landing.recent.map((d) => {
              const st = DOC_STATUS[d.status] ?? { label: d.status, tone: 'neutral' as UiTone };
              return (
                <li key={d.id} className="landing-activity__item">
                  <RelatedEntityLink
                    href={`/dashboard/documents/${d.id}`}
                    code={d.code}
                    label={d.title}
                  />
                  <span className="landing-activity__right">
                    <StatusBadge tone={st.tone}>{st.label}</StatusBadge>
                    {d.updatedAt ? (
                      <span className="landing-activity__date">{d.updatedAt}</span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Áreas</h2>
          <Link className="button button--ghost" href="/dashboard/documents/master">
            Ver listado maestro
          </Link>
        </div>
        {areas.length === 0 ? (
          <EmptyState
            title="No hay áreas configuradas."
            hint="Las áreas provienen del catálogo de calidad."
          />
        ) : (
          <ul className="doc-lib__folders" role="list">
            {areas.map((a) => (
              <li key={a.code ?? a.name}>
                <Link
                  className="doc-lib__folder"
                  href={
                    a.code
                      ? `/dashboard/documents/area/${encodeURIComponent(a.code)}`
                      : `/dashboard/documents/master?area=${encodeURIComponent(a.name)}`
                  }
                >
                  <FolderIcon />
                  <span>
                    <span className="doc-lib__folder-name">{a.name}</span>
                    <br />
                    <span className="doc-lib__folder-count">
                      {a.count} {a.count === 1 ? 'documento' : 'documentos'}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

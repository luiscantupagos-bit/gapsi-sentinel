import Link from 'next/link';
import { requireServerSession } from '@/server/session';
import { getHaccpLanding, type HaccpLandingPlanCard } from '@/server/haccp-landing';
import { HACCP_PLAN_STATUS_LABEL, type HaccpPlanStatus } from '@/features/haccp/haccp-state';
import { recordSourceLabel } from '@/features/records/record-state';
import { PageHeader } from '../_components/ui';
import {
  MetricCard,
  AlertList,
  ProgressMeter,
  RelatedEntityLink,
  StatusBadge,
  EmptyState,
  type AlertItem,
  type UiTone,
} from '../_components/ui-kit';

/**
 * PLATFORM-UX-REDESIGN fase 3 — landing «resumen primero» de HACCP. UX-ONLY: no cambia la
 * metodología; consume `getHaccpLanding`, que reutiliza las lecturas y el readiness canónico.
 * La tabla de planes es la SEGUNDA CAPA (/dashboard/haccp/list).
 */
const STATUS_TONE: Record<string, UiTone> = {
  draft: 'neutral',
  in_review: 'info',
  published: 'success',
  reevaluation_required: 'warning',
  obsolete: 'neutral',
};

function PlanCard({ p }: { p: HaccpLandingPlanCard }) {
  const pct = p.readinessTotal > 0 ? (p.readinessComplete / p.readinessTotal) * 100 : 0;
  return (
    <section className="ui-card landing-panel">
      <div className="landing-activity__item" style={{ border: 0, padding: 0 }}>
        <RelatedEntityLink href={`/dashboard/haccp/${p.id}`} code={p.code} label={p.title} />
        <StatusBadge tone={STATUS_TONE[p.status] ?? 'neutral'}>
          {HACCP_PLAN_STATUS_LABEL[p.status as HaccpPlanStatus] ?? p.status}
        </StatusBadge>
      </div>

      {p.hasVersion ? (
        <>
          <ProgressMeter
            label="Preparación metodológica"
            value={pct}
            detail={`${p.readinessComplete}/${p.readinessTotal} pasos completos${
              p.readinessReview > 0 ? ` · ${p.readinessReview} requieren revisión` : ''
            }`}
            tone={p.readinessReview > 0 ? 'warning' : undefined}
          />
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">{p.significant}</span>
              <span className="landing-metricrow__label">Peligros significativos</span>
            </div>
            <div>
              <span className="landing-metricrow__value">{p.pcc}</span>
              <span className="landing-metricrow__label">PCC</span>
            </div>
            <div>
              <span className="landing-metricrow__value">{p.ppro}</span>
              <span className="landing-metricrow__label">PPRO</span>
            </div>
            <div>
              <span className="landing-metricrow__value">{p.ppr}</span>
              <span className="landing-metricrow__label">PPR</span>
            </div>
          </div>
          <div className="landing-metricrow">
            <div>
              <span className="landing-metricrow__value">{p.validationsPending}</span>
              <span className="landing-metricrow__label">Validaciones pendientes</span>
            </div>
            <div>
              <span
                className={
                  p.verificationsOverdue > 0
                    ? 'landing-metricrow__value landing-metricrow__warn'
                    : 'landing-metricrow__value'
                }
              >
                {p.verificationsOverdue}
              </span>
              <span className="landing-metricrow__label">Verificaciones vencidas</span>
            </div>
            <div>
              <span className="landing-metricrow__value">{p.verificationsUpcoming}</span>
              <span className="landing-metricrow__label">Verificaciones próximas</span>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          title="Sin versión activa"
          hint="Crea la primera versión del plan para iniciar el análisis metodológico."
        />
      )}

      <p className="landing-panel__hint">
        {p.siteName ? `${p.siteName} · ` : ''}
        {p.versionLabel ? `Versión ${p.versionLabel}` : 'Sin versión vigente'}
        {p.responsibleName ? ` · ${p.responsibleName}` : ''}
        {p.nextReviewAt ? ` · Próxima revisión ${p.nextReviewAt}` : ''}
      </p>

      <div className="landing-section__head" style={{ margin: 0 }}>
        <Link className="button button--ghost" href={`/dashboard/haccp/${p.id}`}>
          Abrir workspace
        </Link>
        {p.hasVersion ? (
          <Link className="button button--ghost" href={`/dashboard/haccp/${p.id}/report?print=0`}>
            Plan formal
          </Link>
        ) : null}
      </div>
    </section>
  );
}

export default async function HaccpLandingPage() {
  const session = await requireServerSession();
  const landing = await getHaccpLanding(session.organizationId);
  const s = landing.summary;

  const metrics: { label: string; value: React.ReactNode; href?: string; tone?: UiTone }[] = [
    { label: 'Planes HACCP', value: s.plans, href: '/dashboard/haccp/list' },
    { label: 'Vigentes', value: s.published, tone: s.published > 0 ? 'success' : undefined },
    { label: 'PCC definidos', value: s.totalPcc },
    {
      label: 'Validaciones pendientes',
      value: s.validationsPending,
      tone: s.validationsPending > 0 ? 'warning' : undefined,
    },
    {
      label: 'Verificaciones vencidas',
      value: s.verificationsOverdue,
      tone: s.verificationsOverdue > 0 ? 'danger' : undefined,
    },
    { label: 'Verificaciones próximas', value: s.verificationsUpcoming },
  ];

  const alertItems: AlertItem[] = [
    ...(s.verificationsOverdue > 0
      ? [
          {
            id: 'verif-overdue',
            tone: 'danger' as UiTone,
            title: 'Verificaciones vencidas',
            detail: 'Ocurrencias programadas que pasaron su fecha',
            meta: String(s.verificationsOverdue),
          },
        ]
      : []),
    ...(s.validationsPending > 0
      ? [
          {
            id: 'valid-pending',
            tone: 'warning' as UiTone,
            title: 'Validaciones de control pendientes',
            detail: 'Controles PCC/PPRO sin validación satisfactoria',
            meta: String(s.validationsPending),
          },
        ]
      : []),
    ...(landing.plans.filter((p) => p.status === 'reevaluation_required').length > 0
      ? [
          {
            id: 'reeval',
            tone: 'warning' as UiTone,
            title: 'Planes que requieren reevaluación',
            detail: 'Cambios que obligan a revisar el análisis',
            meta: String(landing.plans.filter((p) => p.status === 'reevaluation_required').length),
          },
        ]
      : []),
    ...(landing.plans.filter((p) => p.readinessReview > 0).length > 0
      ? [
          {
            id: 'readiness-review',
            tone: 'info' as UiTone,
            title: 'Pasos metodológicos por revisar',
            detail: 'Planes con pasos marcados como «revisión requerida»',
            meta: String(landing.plans.filter((p) => p.readinessReview > 0).length),
          },
        ]
      : []),
  ];

  return (
    <main className="container">
      <PageHeader
        title="Planes HACCP"
        subtitle="Estado metodológico, controles críticos, validaciones y verificaciones de cada plan."
        actions={
          <div className="page-head__actions">
            <Link className="button button--ghost" href="/dashboard/haccp/list">
              Listado
            </Link>
            <Link className="button button--primary" href="/dashboard/haccp/new">
              Nuevo Plan HACCP
            </Link>
          </div>
        }
      />

      <div className="ui-metric-grid">
        {metrics.map((m) => (
          <MetricCard key={m.label} href={m.href} label={m.label} value={m.value} tone={m.tone} />
        ))}
      </div>

      <section className="ui-card landing-panel" style={{ marginTop: 'var(--space-5)' }}>
        <h2 className="landing-panel__title">Requiere atención</h2>
        <AlertList items={alertItems} emptyLabel="Sin pendientes HACCP. Todo al día." />
        <p className="landing-panel__hint">
          Vínculo HACCP → CAPA: No configurado (no existe una relación de respaldo entre peligros y
          acciones correctivas; DATA-GAP HACCP-CAPA-LINK).
        </p>
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Planes</h2>
          <Link className="button button--ghost" href="/dashboard/haccp/list">
            Ver listado
          </Link>
        </div>
        {landing.plans.length === 0 ? (
          <EmptyState
            title="Aún no hay planes HACCP."
            hint="Crea el primero para iniciar el análisis de peligros."
          />
        ) : (
          <div className="landing-grid">
            {landing.plans.map((p) => (
              <PlanCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Verificaciones programadas</h2>
        </div>
        {landing.verifications.length === 0 ? (
          <EmptyState title="Sin verificaciones programadas." />
        ) : (
          <ul className="landing-activity">
            {landing.verifications.map((v) => {
              const href = v.taskId
                ? `/dashboard/tasks/${v.taskId}`
                : v.recordId
                  ? `/dashboard/records/${v.recordId}`
                  : `/dashboard/haccp/${v.planId}?tab=verification`;
              return (
                <li key={v.id} className="landing-activity__item">
                  <RelatedEntityLink href={href} code={v.planCode} label={v.title} />
                  <span className="landing-activity__right">
                    {v.overdue ? (
                      <StatusBadge tone="danger">Vencida</StatusBadge>
                    ) : (
                      <StatusBadge tone="info">Programada</StatusBadge>
                    )}
                    {v.responsibleName ? <span className="muted">{v.responsibleName}</span> : null}
                    {v.dueAt ? <span className="landing-activity__date">{v.dueAt}</span> : null}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="landing-section">
        <div className="landing-section__head">
          <h2>Registros HACCP recientes</h2>
          <Link className="button button--ghost" href="/dashboard/records/list?source=haccp">
            Ver registros
          </Link>
        </div>
        {landing.recentRecords.length === 0 ? (
          <EmptyState title="Aún no hay registros HACCP capturados." />
        ) : (
          <ul className="landing-activity">
            {landing.recentRecords.map((r) => (
              <li key={r.id} className="landing-activity__item">
                <RelatedEntityLink
                  href={`/dashboard/records/${r.id}`}
                  code={r.recordNumber}
                  label={r.formTitle}
                />
                <span className="landing-activity__right">
                  <span className="muted">{recordSourceLabel(r.sourceType)}</span>
                  <span className="landing-activity__date">{r.at}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

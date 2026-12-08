'use client';

/**
 * AUDIT-005 §4/§4.1/§4.2/§5 — Resumen ejecutivo con datos REALES del Audit Engine.
 * El PROGRESO (qué tanto se ha evaluado) y el CUMPLIMIENTO (qué tanto es conforme)
 * se muestran por separado y NUNCA se confunden. Si el método es `no_score` no se
 * inventa cumplimiento: sólo progreso. El resumen por sección usa la puntuación del
 * servidor (score.sections), sin fórmulas en el frontend, y navega a la sección.
 */
import {
  ProgressMeter,
  DistributionBar,
  MetricCard,
  EmptyState,
  type DistributionSegment,
} from '../../../../_components/ui-kit';
import type { AuditWorkspaceData } from './workspace-shared';

export function AuditExecutiveSummary({
  data,
  onSelectRequirement,
}: {
  data: AuditWorkspaceData;
  onSelectRequirement: (snapshotId: string) => void;
}) {
  const { score, hasCompliance, totals } = data;

  if (data.integrityError) {
    return (
      <div className="aw-summary">
        <div className="aw-note aw-note--danger" role="alert">
          {data.integrityError}
        </div>
      </div>
    );
  }

  if (!score) {
    return (
      <div className="aw-summary">
        <EmptyState
          title="La auditoría aún no está preparada."
          hint="Genera el checklist desde la preparación para comenzar la ejecución."
        />
      </div>
    );
  }

  const o = score.overall;
  const dist: DistributionSegment[] = [
    { key: 'conforme', label: 'Conforme', value: o.conforming, tone: 'success' },
    { key: 'parcial', label: 'Parcial', value: o.partial, tone: 'warning' },
    { key: 'no_conforme', label: 'No conforme', value: o.nonConforming, tone: 'danger' },
    { key: 'no_aplica', label: 'No aplica', value: o.notApplicable, tone: 'neutral' },
    { key: 'pendiente', label: 'Pendiente', value: o.pending, tone: 'info' },
  ];

  // Tallies de hallazgos (conteos sobre datos ya cargados; el scoring es del motor).
  const byClass = data.findings.reduce<Record<string, number>>((acc, f) => {
    acc[f.classification] = (acc[f.classification] ?? 0) + 1;
    return acc;
  }, {});
  const ncOpen = data.findings.filter(
    (f) =>
      (f.classification === 'major_nc' || f.classification === 'minor_nc') &&
      f.status !== 'closed' &&
      f.status !== 'effective',
  ).length;

  return (
    <div className="aw-summary">
      {/* §4.1 — Progreso y Cumplimiento, visualmente distintos */}
      <div className="aw-summary__meters">
        <div className="aw-meterblock aw-meterblock--progress">
          <span className="aw-meterblock__kicker">Avance de la evaluación</span>
          <ProgressMeter
            label="Progreso"
            value={o.progressPct}
            tone="info"
            detail={`${o.evaluated} de ${o.total} requisitos evaluados · ${o.pending} pendientes`}
          />
        </div>
        <div className="aw-meterblock aw-meterblock--compliance">
          <span className="aw-meterblock__kicker">Nivel de conformidad</span>
          {hasCompliance && o.compliancePct !== null ? (
            <ProgressMeter
              label="Cumplimiento"
              value={o.compliancePct}
              detail={`${o.conforming} conforme(s) · ${o.partial} parcial(es) · ${o.nonConforming} no conforme(s)`}
            />
          ) : (
            <p className="aw-note aw-note--info">
              Este marco no calcula cumplimiento (método sin puntaje). Se muestra únicamente el
              progreso.
            </p>
          )}
        </div>
      </div>

      {/* Distribución de resultados (dato real) */}
      <section className="aw-summary__dist">
        <h3>Distribución de resultados</h3>
        <DistributionBar segments={dist} />
      </section>

      {/* Métricas clave */}
      <div className="aw-summary__metrics">
        <MetricCard
          label="No conformidades abiertas"
          value={ncOpen}
          tone={ncOpen ? 'danger' : 'success'}
        />
        <MetricCard label="Observaciones" value={byClass.observation ?? 0} tone="info" />
        <MetricCard label="Oportunidades de mejora" value={byClass.improvement ?? 0} tone="info" />
        <MetricCard
          label="CAPA abiertas"
          value={totals.openCapa}
          tone={totals.openCapa ? 'warning' : 'neutral'}
        />
        {o.criticalUnmet > 0 && (
          <MetricCard
            label="Requisitos críticos no cubiertos"
            value={o.criticalUnmet}
            tone="danger"
          />
        )}
      </div>

      {/* §5 — Resumen por sección (puntuación del servidor), clickeable */}
      <section className="aw-summary__sections">
        <h3>Resumen por sección</h3>
        <ul className="aw-sectionsummary">
          {data.sections.map((s) => {
            const key = s.code ?? '—';
            const sc = s.score?.score;
            const first = s.requirements[0]?.snapshotId ?? null;
            return (
              <li key={key} className="aw-sectionsummary__row">
                <button
                  type="button"
                  className="aw-sectionsummary__btn"
                  onClick={() => first && onSelectRequirement(first)}
                  disabled={!first}
                >
                  <span className="aw-sectionsummary__code mono">{s.code ?? 'General'}</span>
                  <span className="aw-sectionsummary__title">{s.title ?? 'Sin sección'}</span>
                  <span className="aw-sectionsummary__prog">
                    {sc ? `${sc.progressPct}% avance` : '0% avance'}
                    {hasCompliance && sc?.compliancePct !== null && sc?.compliancePct !== undefined
                      ? ` · ${sc.compliancePct}% cumplimiento`
                      : ''}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

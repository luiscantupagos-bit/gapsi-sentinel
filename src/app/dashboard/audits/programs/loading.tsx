/**
 * PLATFORM-UX-REDESIGN fase 2 — carga de la landing de Programas: aproxima encabezado, métricas y
 * paneles para minimizar el layout shift.
 */
import { SkeletonBlock, SkeletonCard } from '../../_components/ui-kit';

export default function ProgramsLoading() {
  return (
    <main className="container" aria-busy="true" aria-label="Cargando programas">
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.8rem" width="min(260px, 60%)" />
        <SkeletonBlock height="1rem" width="min(320px, 70%)" />
      </div>
      <div className="ui-metric-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="ui-card">
            <SkeletonBlock height="2rem" width="50%" />
            <SkeletonBlock height="0.9rem" width="80%" />
          </div>
        ))}
      </div>
      <div className="landing-grid">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
      </div>
    </main>
  );
}

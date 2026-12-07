/**
 * PLATFORM-UX-REDESIGN Fase 4 — carga de «Mi trabajo»: aproxima encabezado, métricas y paneles.
 */
import { SkeletonBlock, SkeletonCard } from '../_components/ui-kit';

export default function MyWorkLoading() {
  return (
    <main className="container" aria-busy="true" aria-label="Cargando mi trabajo">
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.8rem" width="min(220px, 55%)" />
        <SkeletonBlock height="1rem" width="min(360px, 72%)" />
      </div>
      <div className="ui-metric-grid">
        {Array.from({ length: 4 }).map((_, i) => (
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

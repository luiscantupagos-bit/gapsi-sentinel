/**
 * PLATFORM-UX-REDESIGN fase 3 — carga de la landing de HACCP: aproxima encabezado, métricas y
 * tarjetas de plan para minimizar el layout shift.
 */
import { SkeletonBlock, SkeletonCard } from '../_components/ui-kit';

export default function HaccpLoading() {
  return (
    <main className="container" aria-busy="true" aria-label="Cargando HACCP">
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.8rem" width="min(260px, 60%)" />
        <SkeletonBlock height="1rem" width="min(380px, 74%)" />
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
        <SkeletonCard lines={5} />
        <SkeletonCard lines={5} />
      </div>
    </main>
  );
}

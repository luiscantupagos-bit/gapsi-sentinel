/**
 * PLATFORM-UX-REDESIGN fase 1 — estado de carga del detalle de indicador. Aproxima el encabezado,
 * las tarjetas de resumen y el bloque de la gráfica para minimizar el layout shift.
 */
import { SkeletonBlock, SkeletonCard } from '../../_components/ui-kit';

export default function KpiDetailLoading() {
  return (
    <main className="container" aria-busy="true" aria-label="Cargando indicador">
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.8rem" width="min(300px, 65%)" />
        <SkeletonBlock height="1rem" width="min(260px, 55%)" />
      </div>
      <div className="ui-kpi-grid">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} lines={2} />
        ))}
      </div>
      <div className="ui-card" aria-hidden="true">
        <SkeletonBlock height="1.2rem" width="40%" />
        <SkeletonBlock height="220px" width="100%" radius="var(--radius)" />
      </div>
    </main>
  );
}

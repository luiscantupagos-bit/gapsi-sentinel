/**
 * PLATFORM-UX-REDESIGN fase 1 — estado de carga de la lista de Indicadores. Aproxima el encabezado y
 * el grid de tarjetas KPI para minimizar el layout shift.
 */
import { SkeletonBlock, SkeletonCard } from '../_components/ui-kit';

export default function KpisLoading() {
  return (
    <main className="container" aria-busy="true" aria-label="Cargando indicadores">
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.8rem" width="min(260px, 60%)" />
        <SkeletonBlock height="1rem" width="min(360px, 80%)" />
      </div>
      <div className="ui-kpi-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} lines={4} />
        ))}
      </div>
    </main>
  );
}

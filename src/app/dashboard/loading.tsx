/**
 * PLATFORM-UX-REDESIGN fase 1 — estado de carga del Dashboard. Aproxima el encabezado, la fila de
 * KPIs y las tarjetas de las filas inferiores para reducir el salto de layout (loading.tsx de
 * Next.js: se muestra durante la carga del server component de la página).
 */
import { SkeletonBlock, SkeletonCard } from './_components/ui-kit';

export default function DashboardLoading() {
  return (
    <main className="container exec2" aria-busy="true" aria-label="Cargando panel">
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.8rem" width="min(340px, 70%)" />
        <SkeletonBlock height="1rem" width="min(240px, 55%)" />
      </div>
      <div className="kpitiles">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="kpitile">
            <SkeletonBlock height="3.4rem" width="100%" radius="var(--radius)" />
          </div>
        ))}
      </div>
      <div className="exec-grid exec-grid--3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} lines={4} />
        ))}
      </div>
    </main>
  );
}

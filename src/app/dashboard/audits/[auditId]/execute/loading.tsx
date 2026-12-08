import { Skeleton, SkeletonBlock } from '../../../_components/ui-kit';

/**
 * AUDIT-005 §37 — Skeleton de carga del workspace de ejecución: encabezado, barra
 * de pestañas y layout índice + tarjeta, para minimizar el salto de layout.
 */
export default function ExecuteLoading() {
  return (
    <main className="container aw" aria-busy="true" aria-label="Cargando workspace de auditoría">
      <SkeletonBlock height="0.9rem" width="200px" />
      <div className="ui-skeleton-head">
        <SkeletonBlock height="1.6rem" width="min(320px, 60%)" />
        <SkeletonBlock height="1rem" width="min(220px, 45%)" />
      </div>
      <div className="aw-skeleton-facts">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBlock key={i} height="2.4rem" width="100%" radius="8px" />
        ))}
      </div>
      <div className="ui-skeleton-filters">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBlock key={i} height="2.2rem" width="120px" radius="8px" />
        ))}
      </div>
      <div className="aw-layout">
        <aside className="aw-layout__nav">
          <SkeletonCardList rows={6} />
        </aside>
        <div className="aw-layout__main">
          <div className="ui-card">
            <SkeletonBlock height="1.3rem" width="40%" />
            <Skeleton lines={6} />
          </div>
        </div>
      </div>
    </main>
  );
}

function SkeletonCardList({ rows }: { rows: number }) {
  return (
    <div className="ui-skeleton-table">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBlock key={i} height="2rem" width="100%" radius="6px" />
      ))}
    </div>
  );
}

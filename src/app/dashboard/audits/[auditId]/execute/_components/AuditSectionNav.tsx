'use client';

/**
 * AUDIT-005 §6/§7 — Navegación por capítulos/secciones y requisitos. Se construye
 * desde los AuditRequirementSnapshots agrupados por sección (en el loader); NO hay
 * capítulos hardcodeados: ISO 9001 es sólo el contenido del paquete. Cada requisito
 * muestra un punto de estado (glifo + color, no sólo color). Componente UNIVERSAL.
 */
import { resultGlyph, resultTone, type WorkspaceSection } from './workspace-shared';

export function AuditSectionNav({
  sections,
  selectedSnapshotId,
  onSelect,
}: {
  sections: readonly WorkspaceSection[];
  selectedSnapshotId: string | null;
  onSelect: (snapshotId: string) => void;
}) {
  const selectedSection = sections.find((s) =>
    s.requirements.some((r) => r.snapshotId === selectedSnapshotId),
  );

  return (
    <nav className="aw-nav" aria-label="Secciones y requisitos de la auditoría">
      {sections.map((section) => {
        const key = section.code ?? '—';
        const pct = section.score?.score.progressPct ?? null;
        const isOpen = section === selectedSection;
        return (
          <details key={key} className="aw-nav__section" open={isOpen || sections.length <= 2}>
            <summary className="aw-nav__sectionhead">
              <span className="aw-nav__sectioncode mono">{section.code ?? 'General'}</span>
              <span className="aw-nav__sectiontitle">{section.title ?? 'Sin sección'}</span>
              {pct !== null && <span className="aw-nav__sectionpct">{pct}%</span>}
            </summary>
            <ul className="aw-nav__list">
              {section.requirements.map((r) => {
                const active = r.snapshotId === selectedSnapshotId;
                return (
                  <li key={r.snapshotId}>
                    <button
                      type="button"
                      className={`aw-nav__item${active ? ' is-active' : ''}`}
                      aria-current={active ? 'true' : undefined}
                      onClick={() => onSelect(r.snapshotId)}
                    >
                      <span
                        className={`aw-nav__dot aw-nav__dot--${resultTone(r.result)}`}
                        aria-hidden="true"
                      >
                        {resultGlyph(r.result)}
                      </span>
                      <span className="aw-nav__itemcode mono">{r.requirementCode}</span>
                      <span className="aw-nav__itemtitle">{r.requirementTitle}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </nav>
  );
}

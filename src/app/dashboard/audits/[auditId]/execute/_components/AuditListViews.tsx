'use client';

/**
 * AUDIT-005 §21/§22/§23 — Vistas de pestaña: hallazgos, evidencia y pendientes.
 * Presentacionales; reciben listas ya filtradas/buscadas desde el orquestador
 * (búsqueda client-side sobre el snapshot ya cargado, §24). Estados vacíos
 * explicativos (nunca «—»).
 */
import { FindingClassBadge, FindingStatusBadge, ResultBadge } from '../../../_components/AuditBits';
import { EmptyState } from '../../../../_components/ui-kit';
import {
  fmtDate,
  resultGlyph,
  resultTone,
  type WorkspaceEvidence,
  type WorkspaceFinding,
  type WorkspaceRequirement,
} from './workspace-shared';

export function AuditFindingsView({
  findings,
  onOpenFinding,
}: {
  findings: readonly WorkspaceFinding[];
  onOpenFinding: (id: string) => void;
}) {
  if (findings.length === 0)
    return (
      <EmptyState
        title="No hay hallazgos que coincidan."
        hint="Registra hallazgos desde cada requisito."
      />
    );
  return (
    <ul className="aw-tablelist">
      {findings.map((f) => (
        <li key={f.id}>
          <button type="button" className="aw-tablelist__row" onClick={() => onOpenFinding(f.id)}>
            <span className="mono aw-tablelist__code">{f.folio}</span>
            <span className="aw-tablelist__main">{f.title}</span>
            <FindingClassBadge classification={f.classification} />
            <FindingStatusBadge status={f.status} />
            <span className="aw-tablelist__meta mono">{f.requirementCode ?? 'Sin requisito'}</span>
            {f.capaId && <span className="ui-badge ui-badge--info">CAPA</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

const EVIDENCE_TYPE_LABEL: Record<string, string> = {
  document: 'Documento',
  record: 'Registro',
  observation: 'Observación',
  photo: 'Fotografía',
  measurement: 'Medición',
  system: 'Sistema',
  sample: 'Muestra',
  interview: 'Entrevista',
};

export function AuditEvidenceView({ evidence }: { evidence: readonly WorkspaceEvidence[] }) {
  if (evidence.length === 0)
    return (
      <EmptyState
        title="No hay evidencia que coincida."
        hint="Agrega evidencia desde cada requisito en la pestaña de requisitos."
      />
    );
  return (
    <ul className="aw-tablelist">
      {evidence.map((e) => {
        const date = fmtDate(e.createdAt);
        return (
          <li key={e.id}>
            <span className="aw-tablelist__row aw-tablelist__row--static">
              <span className="ui-badge ui-badge--neutral">
                {EVIDENCE_TYPE_LABEL[e.evidenceType] ?? e.evidenceType}
              </span>
              <span className="aw-tablelist__main">{e.description}</span>
              <span className="aw-tablelist__meta mono">
                {e.requirementCode ?? 'Sin requisito'}
              </span>
              {e.source && <span className="aw-tablelist__meta">{e.source}</span>}
              {date && <span className="aw-tablelist__meta">{date}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function AuditPendingView({
  requirements,
  onSelect,
}: {
  requirements: readonly WorkspaceRequirement[];
  onSelect: (snapshotId: string) => void;
}) {
  if (requirements.length === 0)
    return (
      <EmptyState
        title="No hay requisitos pendientes."
        hint="Todos los requisitos del filtro actual ya tienen un resultado."
      />
    );
  return (
    <ul className="aw-tablelist">
      {requirements.map((r) => (
        <li key={r.snapshotId}>
          <button
            type="button"
            className="aw-tablelist__row"
            onClick={() => onSelect(r.snapshotId)}
          >
            <span className={`aw-nav__dot aw-nav__dot--${resultTone(r.result)}`} aria-hidden="true">
              {resultGlyph(r.result)}
            </span>
            <span className="mono aw-tablelist__code">{r.requirementCode}</span>
            <span className="aw-tablelist__main">{r.requirementTitle}</span>
            <span className="aw-tablelist__meta mono">{r.sectionCode ?? 'General'}</span>
            <ResultBadge result={r.result} />
          </button>
        </li>
      ))}
    </ul>
  );
}

'use client';

/**
 * AUDIT-005 §21/§22/§23 — Vistas de pestaña: hallazgos, evidencia y pendientes.
 * Presentacionales; reciben listas ya filtradas/buscadas desde el orquestador
 * (búsqueda client-side sobre el snapshot ya cargado, §24). Estados vacíos
 * explicativos (nunca «—»).
 */
import { useMemo, useState } from 'react';
import { FindingClassBadge, FindingStatusBadge, ResultBadge } from '../../../_components/AuditBits';
import { EmptyState } from '../../../../_components/ui-kit';
import {
  FINDING_CLASSIFICATION_LABEL,
  isFindingOpen,
  type FindingStatus,
} from '@/features/audits/finding-state';
import {
  fmtDate,
  resultGlyph,
  resultTone,
  type WorkspaceAttention,
  type WorkspaceEvidence,
  type WorkspaceFinding,
  type WorkspaceFindingSummary,
  type WorkspaceRequirement,
} from './workspace-shared';

const CLASS_FILTERS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'all', label: 'Todas las clasificaciones' },
  ...(
    [
      'major_nc',
      'minor_nc',
      'observation',
      'improvement',
      'strength',
      'insufficient_evidence',
    ] as const
  ).map((c) => ({ value: c, label: FINDING_CLASSIFICATION_LABEL[c] })),
];

const STATUS_FILTERS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'open', label: 'Abiertos' },
  { value: 'resolved', label: 'Resueltos (eficaz/cerrado)' },
];

const CAPA_FILTERS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'all', label: 'CAPA: todas' },
  { value: 'with', label: 'Con CAPA' },
  { value: 'without', label: 'Sin CAPA' },
];

export function AuditFindingsView({
  findings,
  summary,
  attention,
  onOpenFinding,
}: {
  findings: readonly WorkspaceFinding[];
  summary: WorkspaceFindingSummary;
  attention: readonly WorkspaceAttention[];
  onOpenFinding: (id: string) => void;
}) {
  const [cls, setCls] = useState('all');
  const [status, setStatus] = useState('all');
  const [capa, setCapa] = useState('all');

  const visible = useMemo(
    () =>
      findings.filter((f) => {
        if (cls !== 'all' && f.classification !== cls) return false;
        if (status === 'open' && !isFindingOpen(f.status as FindingStatus)) return false;
        if (status === 'resolved' && isFindingOpen(f.status as FindingStatus)) return false;
        if (capa === 'with' && !f.capaId) return false;
        if (capa === 'without' && f.capaId) return false;
        return true;
      }),
    [findings, cls, status, capa],
  );

  return (
    <div className="aw-findings">
      {/* KPIs (§16) */}
      <ul className="aw-kpis" aria-label="Resumen de hallazgos">
        <li>
          <span className="aw-kpis__n">{summary.total}</span>
          <span className="aw-kpis__l">Total</span>
        </li>
        <li>
          <span className="aw-kpis__n">{summary.open}</span>
          <span className="aw-kpis__l">Abiertos</span>
        </li>
        <li>
          <span className="aw-kpis__n">{summary.withCapa}</span>
          <span className="aw-kpis__l">Con CAPA</span>
        </li>
        <li className={summary.ncWithoutCapa > 0 ? 'aw-kpis--alert' : undefined}>
          <span className="aw-kpis__n">{summary.ncWithoutCapa}</span>
          <span className="aw-kpis__l">NC sin CAPA</span>
        </li>
      </ul>

      {/* Alertas de consistencia (§17) */}
      {attention.length > 0 && (
        <ul className="aw-attention" aria-label="Alertas de consistencia">
          {attention.map((a, i) => (
            <li
              key={`${a.kind}-${a.findingId ?? a.requirementCode ?? i}`}
              className="aw-attention__item"
            >
              {a.message}
            </li>
          ))}
        </ul>
      )}

      {/* Filtros (§22) */}
      <div className="aw-toolbar">
        <label className="aw-filter">
          <span className="field__label">Clasificación</span>
          <select value={cls} onChange={(e) => setCls(e.target.value)}>
            {CLASS_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label className="aw-filter">
          <span className="field__label">Estado</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label className="aw-filter">
          <span className="field__label">CAPA</span>
          <select value={capa} onChange={(e) => setCapa(e.target.value)}>
            {CAPA_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No hay hallazgos que coincidan."
          hint="Ajusta los filtros o registra hallazgos desde cada requisito."
        />
      ) : (
        <ul className="aw-tablelist">
          {visible.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                className="aw-tablelist__row"
                onClick={() => onOpenFinding(f.id)}
              >
                <span className="mono aw-tablelist__code">{f.folio}</span>
                <span className="aw-tablelist__main">{f.title}</span>
                <FindingClassBadge classification={f.classification} />
                <FindingStatusBadge status={f.status} />
                <span className="aw-tablelist__meta mono">
                  {f.requirementCode ?? 'Sin requisito'}
                </span>
                {f.capaId ? (
                  <span className="ui-badge ui-badge--info">CAPA</span>
                ) : f.capaEligibility === 'required' ? (
                  <span className="ui-badge ui-badge--danger">Sin CAPA</span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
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

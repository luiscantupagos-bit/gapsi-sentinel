'use client';

/**
 * AUDIT-005 §8–§20 — Tarjeta de requisito (centro del workspace). Componente
 * UNIVERSAL (no específico de ISO 9001): encabezado con identidad y estado,
 * control de evaluación, guía rica, panel de evidencia y hallazgos del requisito.
 * No reimplementa reglas: todo se persiste vía las server actions del dominio.
 */
import { ResultBadge, FindingClassBadge, FindingStatusBadge } from '../../../_components/AuditBits';
import { StatusBadge } from '../../../../_components/ui-kit';
import {
  fmtDate,
  resultGlyph,
  type WorkspaceRequirement,
  type WorkspaceFinding,
  type WorkspaceEvidence,
} from './workspace-shared';
import { AuditRequirementEvalForm } from './AuditRequirementEvalForm';
import { AuditGuidancePanel } from './AuditGuidancePanel';
import { AuditEvidencePanel } from './AuditEvidencePanel';
import { AuditFindingForm } from './AuditFindingForm';

export function AuditRequirementCard({
  auditId,
  requirement,
  evidence,
  findings,
  canAct,
  onOpenFinding,
}: {
  auditId: string;
  requirement: WorkspaceRequirement;
  evidence: readonly WorkspaceEvidence[];
  findings: readonly WorkspaceFinding[];
  canAct: boolean;
  onOpenFinding: (id: string) => void;
}) {
  const r = requirement;
  const lastDate = fmtDate(r.lastEvaluatedAt);
  const suggestFinding = r.result === 'no_conforme' || r.result === 'parcial';

  return (
    <article className="aw-reqcard" aria-labelledby={`req-${r.snapshotId}`}>
      <header className="aw-reqcard__head">
        <div className="aw-reqcard__id">
          <span className="mono aw-reqcard__code">{r.requirementCode}</span>
          {r.sectionCode && <span className="ui-badge ui-badge--neutral">{r.sectionCode}</span>}
          {r.isCritical && <StatusBadge tone="warning">Crítico</StatusBadge>}
        </div>
        <h3 id={`req-${r.snapshotId}`} className="aw-reqcard__title">
          {r.requirementTitle}
        </h3>
        <div className="aw-reqcard__status">
          <span aria-hidden="true" className="aw-reqcard__glyph">
            {resultGlyph(r.result)}
          </span>
          <ResultBadge result={r.result} />
          <span className="aw-reqcard__counts">
            {r.evidenceCount} evidencia{r.evidenceCount === 1 ? '' : 's'} · {r.findingCount}{' '}
            hallazgo
            {r.findingCount === 1 ? '' : 's'}
          </span>
          {lastDate ? (
            <span className="aw-reqcard__meta">
              Última evaluación: {lastDate}
              {r.lastEvaluatedBy ? ` · ${r.lastEvaluatedBy}` : ''}
            </span>
          ) : (
            <span className="aw-reqcard__meta">Sin evaluar todavía</span>
          )}
          {r.fieldVerificationRequired && (
            <StatusBadge tone="info">Requiere verificación en campo</StatusBadge>
          )}
        </div>
      </header>

      {/* Evaluación (o solo lectura) */}
      {canAct ? (
        <AuditRequirementEvalForm
          auditId={auditId}
          checklistItemId={r.checklistItemId ?? ''}
          currentResult={r.result}
          foundEvidence={r.foundEvidence}
          comment={r.comment}
          fieldVerificationRequired={r.fieldVerificationRequired}
          privateNotes={r.privateNotes}
        />
      ) : (
        <div className="aw-readonly" role="note">
          <p>Auditoría en solo lectura: la evaluación no puede modificarse.</p>
          {r.foundEvidence && (
            <p>
              <strong>Evidencia encontrada:</strong> {r.foundEvidence}
            </p>
          )}
          {r.comment && (
            <p>
              <strong>Comentario:</strong> {r.comment}
            </p>
          )}
        </div>
      )}

      {/* Guía rica (qué exige + guía del auditor + nota sectorial) */}
      <AuditGuidancePanel summary={r.summary} guidance={r.guidance} />

      {/* Evidencia del requisito */}
      <AuditEvidencePanel
        auditId={auditId}
        checklistItemId={r.checklistItemId}
        evidence={evidence}
        canAct={canAct}
      />

      {/* Hallazgos del requisito */}
      <section className="aw-reqfindings">
        <h4>Hallazgos ({findings.length})</h4>
        {r.result === 'no_conforme' && findings.length === 0 && (
          <p className="aw-note aw-note--danger small" role="alert">
            Requisito no conforme sin hallazgo registrado. Documenta el hallazgo para sustentar el
            resultado.
          </p>
        )}
        {findings.length === 0 ? (
          <p className="muted small">Sin hallazgos registrados para este requisito.</p>
        ) : (
          <ul className="aw-findinglist">
            {findings.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  className="aw-findinglist__btn"
                  onClick={() => onOpenFinding(f.id)}
                >
                  <span className="mono">{f.folio}</span>
                  <span className="aw-findinglist__title">{f.title}</span>
                  <FindingClassBadge classification={f.classification} />
                  <FindingStatusBadge status={f.status} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {canAct && (
          <AuditFindingForm
            auditId={auditId}
            snapshotId={r.snapshotId}
            requirementCode={r.requirementCode}
            suggest={suggestFinding && findings.length === 0}
          />
        )}
      </section>
    </article>
  );
}

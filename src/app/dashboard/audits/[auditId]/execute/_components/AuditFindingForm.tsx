'use client';

/**
 * AUDIT-005 §18/§18.1/§19.1 — Alta de hallazgo sobre el requisito. NUNCA se crea
 * un hallazgo automáticamente al marcar «No cumple»/«Parcial»: sólo se sugiere
 * (CTA). Usa createFindingAction y la taxonomía EXISTENTE de clasificación/
 * severidad (nada inventado). El folio y el resto de reglas los fija el servidor.
 */
import { useRef } from 'react';
import {
  FINDING_CLASSIFICATIONS,
  FINDING_CLASSIFICATION_LABEL,
  FINDING_SEVERITIES,
  FINDING_SEVERITY_LABEL,
} from '@/features/audits/finding-state';
import { WorkspaceActionForm } from './WorkspaceActionForm';
import { createFindingAction } from '../../../actions';

export function AuditFindingForm({
  auditId,
  snapshotId,
  requirementCode,
  suggest,
}: {
  auditId: string;
  snapshotId: string;
  requirementCode: string;
  suggest: boolean;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  return (
    <section className="aw-findingform">
      {suggest && (
        <p className="aw-note aw-note--warning" role="note">
          Este resultado suele ameritar un hallazgo. Registrarlo es una decisión del auditor; no se
          crea de forma automática.
        </p>
      )}
      <details className="aw-disclosure" ref={ref}>
        <summary>Registrar hallazgo</summary>
        <WorkspaceActionForm
          action={createFindingAction}
          hidden={{ auditId, snapshotId }}
          button="Crear hallazgo"
          variant="ghost"
          resetOnSuccess
          onSuccess={() => {
            if (ref.current) ref.current.open = false;
          }}
        >
          <label className="field field--full">
            <span className="field__label">Título</span>
            <input name="title" required placeholder="Describe el hallazgo en una línea" />
          </label>
          <div className="form-grid">
            <label className="field">
              <span className="field__label">Clasificación</span>
              <select name="classification" defaultValue="observation">
                {FINDING_CLASSIFICATIONS.map((c) => (
                  <option key={c} value={c}>
                    {FINDING_CLASSIFICATION_LABEL[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Severidad</span>
              <select name="severity" defaultValue="medium">
                {FINDING_SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {FINDING_SEVERITY_LABEL[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field field--full">
            <span className="field__label">Descripción</span>
            <textarea name="description" rows={2} />
          </label>
          <label className="field field--full">
            <span className="field__label">Evidencia objetiva</span>
            <textarea name="objectiveEvidence" rows={2} />
          </label>
          <label className="field field--full">
            <span className="field__label">Requisito incumplido</span>
            <input name="requirementBreached" defaultValue={requirementCode} />
          </label>
        </WorkspaceActionForm>
      </details>
    </section>
  );
}

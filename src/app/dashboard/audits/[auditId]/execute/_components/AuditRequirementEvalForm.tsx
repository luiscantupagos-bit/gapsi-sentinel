'use client';

/**
 * AUDIT-005 §8.1/§8.2/§15 — Control de evaluación del requisito. Grupo de botones
 * segmentado implementado con radios NATIVOS (teclado + ARIA del navegador) dentro
 * de un role="radiogroup". La evaluación se persiste vía setResultAction →
 * setChecklistResult (NUNCA BD directa); las reglas sensibles (NA exige motivo,
 * solo lectura, historial) las valida el SERVIDOR. Captura: evidencia encontrada,
 * comentario, requiere verificación en campo y notas privadas. Guardado explícito.
 */
import { useState } from 'react';
import { RESULT_SEGMENTS } from './workspace-shared';
import { WorkspaceActionForm } from './WorkspaceActionForm';
import { setResultAction } from '../../../actions';

export function AuditRequirementEvalForm({
  auditId,
  checklistItemId,
  currentResult,
  foundEvidence,
  comment,
  fieldVerificationRequired,
  privateNotes,
}: {
  auditId: string;
  checklistItemId: string;
  currentResult: string;
  foundEvidence: string | null;
  comment: string | null;
  fieldVerificationRequired: boolean;
  privateNotes: string | null;
}) {
  const [result, setResult] = useState(currentResult);
  const [fieldVerif, setFieldVerif] = useState(fieldVerificationRequired);
  const naSelected = result === 'no_aplica';

  return (
    <WorkspaceActionForm
      action={setResultAction}
      hidden={{ auditId, checklistItemId }}
      button="Guardar evaluación"
      className="aw-eval"
    >
      <fieldset className="aw-eval__group">
        <legend className="aw-eval__legend" id={`eval-${checklistItemId}`}>
          Resultado de la evaluación
        </legend>
        <div className="aw-seg" role="radiogroup" aria-labelledby={`eval-${checklistItemId}`}>
          {RESULT_SEGMENTS.map((seg) => (
            <label
              key={seg.code}
              className={`aw-seg__opt aw-seg__opt--${seg.tone}${
                result === seg.code ? ' is-selected' : ''
              }`}
            >
              <input
                type="radio"
                name="result"
                value={seg.code}
                checked={result === seg.code}
                onChange={() => setResult(seg.code)}
              />
              <span>{seg.label}</span>
            </label>
          ))}
        </div>
        {naSelected && (
          <p className="aw-eval__hint" role="note">
            «No aplica» exige un motivo: captúralo en el comentario (lo valida el servidor).
          </p>
        )}
      </fieldset>

      <label className="field field--full">
        <span className="field__label">Evidencia encontrada</span>
        <textarea
          name="foundEvidence"
          rows={2}
          defaultValue={foundEvidence ?? ''}
          placeholder="Qué se observó / qué respalda el resultado"
        />
      </label>

      <label className="field field--full">
        <span className="field__label">
          Comentario{naSelected ? ' (motivo de «No aplica»)' : ''}
        </span>
        <textarea name="comment" rows={2} defaultValue={comment ?? ''} aria-required={naSelected} />
      </label>

      <label className="aw-check">
        <input
          type="checkbox"
          checked={fieldVerif}
          onChange={(e) => setFieldVerif(e.target.checked)}
        />
        <span>Requiere verificación en campo</span>
      </label>
      <input type="hidden" name="fieldVerificationRequired" value={fieldVerif ? 'true' : 'false'} />

      <label className="field field--full">
        <span className="field__label">Notas privadas del auditor</span>
        <textarea
          name="privateNotes"
          rows={2}
          defaultValue={privateNotes ?? ''}
          placeholder="Notas de trabajo (no forman parte del dictamen)"
        />
      </label>
    </WorkspaceActionForm>
  );
}

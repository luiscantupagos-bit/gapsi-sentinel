'use client';

/**
 * AUDIT-005 §17 — Panel de evidencia del requisito. Lista la evidencia ya
 * registrada y permite agregar nueva reutilizando addEvidenceAction (sin
 * almacenamiento paralelo). La evidencia puede referir a un documento del módulo
 * documental (documentId) o a una fuente externa (campo source).
 */
import Link from 'next/link';
import { fmtDate, type WorkspaceEvidence } from './workspace-shared';
import { WorkspaceActionForm } from './WorkspaceActionForm';
import { addEvidenceAction } from '../../../actions';

const EVIDENCE_TYPE_LABEL: Record<string, string> = {
  document: 'Documento',
  record: 'Registro',
  observation: 'Observación en campo',
  photo: 'Fotografía',
  measurement: 'Medición',
  system: 'Sistema',
  sample: 'Muestra',
  interview: 'Entrevista',
};

export function AuditEvidencePanel({
  auditId,
  checklistItemId,
  evidence,
  canAct,
}: {
  auditId: string;
  checklistItemId: string | null;
  evidence: readonly WorkspaceEvidence[];
  canAct: boolean;
}) {
  return (
    <section className="aw-evidence">
      <h4>Evidencia ({evidence.length})</h4>
      {evidence.length === 0 ? (
        <p className="muted small">Aún no se registra evidencia para este requisito.</p>
      ) : (
        <ul className="aw-evlist">
          {evidence.map((e) => {
            const date = fmtDate(e.createdAt);
            return (
              <li key={e.id} className="aw-evlist__item">
                <span className="ui-badge ui-badge--neutral">
                  {EVIDENCE_TYPE_LABEL[e.evidenceType] ?? e.evidenceType}
                </span>
                <span className="aw-evlist__desc">{e.description}</span>
                <span className="aw-evlist__meta">
                  {e.documentId && (
                    <Link href={`/dashboard/documents/${e.documentId}`}>Ver documento</Link>
                  )}
                  {e.externalRef && <span>Ref.: {e.externalRef}</span>}
                  {e.source && <span>{e.source}</span>}
                  {date && <span>{date}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {canAct && checklistItemId && (
        <details className="aw-disclosure">
          <summary>Agregar evidencia</summary>
          <WorkspaceActionForm
            action={addEvidenceAction}
            hidden={{ auditId, checklistItemId }}
            button="Registrar evidencia"
            variant="ghost"
            resetOnSuccess
          >
            <div className="form-grid">
              <label className="field">
                <span className="field__label">Tipo</span>
                <select name="evidenceType" defaultValue="observation">
                  <option value="document">Documento</option>
                  <option value="record">Registro</option>
                  <option value="observation">Observación en campo</option>
                  <option value="photo">Fotografía</option>
                  <option value="measurement">Medición</option>
                  <option value="system">Sistema</option>
                  <option value="sample">Muestra</option>
                </select>
              </label>
              <label className="field">
                <span className="field__label">Fuente / referencia</span>
                <input name="source" placeholder="p. ej. folio, área, enlace externo" />
              </label>
            </div>
            <label className="field field--full">
              <span className="field__label">Descripción</span>
              <input name="description" required placeholder="Qué evidencia se encontró" />
            </label>
          </WorkspaceActionForm>
        </details>
      )}
    </section>
  );
}

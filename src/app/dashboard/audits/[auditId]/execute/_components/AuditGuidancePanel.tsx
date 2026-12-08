/**
 * AUDIT-005 §9–§14 — Guía del requisito (presentacional). Separa visualmente lo
 * que el requisito EXIGE (paráfrasis técnica del texto normativo) de la GUÍA del
 * auditor (ejemplos, no obligatorios). La guía se lee de la versión EXACTA ligada
 * (inmutable). Nada de esto puntúa: las NC posibles son ejemplos y la NOTA
 * SECTORIAL no forma parte del requisito ISO 9001. Acordeones nativos <details>
 * (teclado y semántica del navegador).
 */
import type { RequirementGuidance } from '@/features/audit-engine';

function ArrayAccordion({
  title,
  items,
  note,
  open = false,
}: {
  title: string;
  items: readonly string[] | undefined;
  note?: string;
  open?: boolean;
}) {
  if (!items || items.length === 0) return null;
  return (
    <details className="aw-acc" open={open}>
      <summary className="aw-acc__summary">
        {title} <span className="aw-acc__count">{items.length}</span>
      </summary>
      <div className="aw-acc__body">
        {note && <p className="aw-note aw-note--soft">{note}</p>}
        <ul className="aw-list">
          {items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export function AuditGuidancePanel({
  summary,
  guidance,
}: {
  summary: string | null;
  guidance: RequirementGuidance;
}) {
  const requirementText = guidance.requirementText ?? summary;

  return (
    <div className="aw-guidance">
      {/* §9 — Qué exige el requisito (paráfrasis técnica) */}
      <section className="aw-reqtext">
        <div className="aw-reqtext__head">
          <h4>Qué exige el requisito</h4>
          <span className="ui-badge ui-badge--neutral" title="Texto normativo reinterpretado">
            Paráfrasis técnica
          </span>
        </div>
        {requirementText ? (
          <p>{requirementText}</p>
        ) : (
          <p className="muted">Este requisito no incluye texto descriptivo adicional.</p>
        )}
      </section>

      {/* §10 — Información documentada */}
      {guidance.documentedInformation && (
        <section className="aw-infoblock">
          <h4>Información documentada</h4>
          <p>{guidance.documentedInformation}</p>
        </section>
      )}

      {/* Regla de aplicabilidad (no se auto-evalúa) */}
      {guidance.applicabilityRule && (
        <p className="aw-note aw-note--info">
          <strong>Aplicabilidad:</strong> {guidance.applicabilityRule} (criterio del auditor; no se
          determina automáticamente).
        </p>
      )}

      {/* §11 — Guía del auditor (distinta del requisito) */}
      <div className="aw-guidance__section">
        <p className="aw-guidance__kicker">
          Guía del auditor — orientación práctica, no forma parte del requisito.
        </p>
        {guidance.auditGuidance && (
          <details className="aw-acc" open>
            <summary className="aw-acc__summary">Cómo auditar</summary>
            <div className="aw-acc__body">
              <p>{guidance.auditGuidance}</p>
            </div>
          </details>
        )}
        <ArrayAccordion title="Documentos a revisar" items={guidance.documents} />
        <ArrayAccordion title="Registros a revisar" items={guidance.records} />
        <ArrayAccordion title="Entrevistas sugeridas" items={guidance.interviews} />
        <ArrayAccordion title="Qué observar" items={guidance.observations} />
        <ArrayAccordion title="Indicadores" items={guidance.indicators} />
        <ArrayAccordion title="Evidencia aceptable" items={guidance.acceptableEvidence} />
        <ArrayAccordion title="Brechas comunes" items={guidance.commonGaps} />
        {/* §11.1 — NC posibles: ejemplos, NO implican no conformidad automática */}
        <ArrayAccordion
          title="No conformidades posibles"
          items={guidance.possibleNonconformities}
          note="Ejemplos orientativos. NO implican no conformidad: el resultado lo determina el auditor con evidencia."
        />
      </div>

      {/* §12 — Evidencia sugerida (ejemplos, no obligatoria) */}
      {(guidance.expectedEvidence || (guidance.suggestedEvidence?.length ?? 0) > 0) && (
        <details className="aw-acc">
          <summary className="aw-acc__summary">Evidencia sugerida</summary>
          <div className="aw-acc__body">
            <p className="aw-note aw-note--soft">
              Ejemplos de evidencia. No es una lista obligatoria ni exhaustiva.
            </p>
            {guidance.expectedEvidence && <p>{guidance.expectedEvidence}</p>}
            {guidance.suggestedEvidence && guidance.suggestedEvidence.length > 0 && (
              <ul className="aw-list">
                {guidance.suggestedEvidence.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
            )}
          </div>
        </details>
      )}

      {/* §13 — Preguntas de auditoría (no puntúan, no son checklist) */}
      <ArrayAccordion
        title="Preguntas de auditoría"
        items={guidance.auditQuestions}
        note="Preguntas de apoyo para la entrevista. No se puntúan ni son un segundo checklist."
      />

      {/* §14 — Nota sectorial, separada y sin impacto en el puntaje. AUDIT-009:
          etiqueta agnóstica del marco (el panel debe servir a cualquier
          FrameworkVersion, no sólo ISO 9001). */}
      {guidance.sectorNotes && (
        <section className="aw-sector" role="note">
          <h4 className="aw-sector__title">
            Nota sectorial — complementaria, no forma parte del requisito
          </h4>
          <p>{guidance.sectorNotes}</p>
        </section>
      )}
    </div>
  );
}

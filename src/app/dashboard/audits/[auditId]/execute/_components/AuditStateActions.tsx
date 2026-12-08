'use client';

/**
 * AUDIT-005 §30/§31 — Acciones de estado de la auditoría. Sólo se ofrecen las
 * transiciones VÁLIDAS (calculadas en servidor con audit-state.ts). «Completar»
 * usa completeAuditAction → completeAudit, que aplica el readiness real y muestra
 * los motivos de bloqueo del servidor (sin atajos). El resto usa transitionAudit.
 */
import type { WorkspaceTransition } from './workspace-shared';
import { WorkspaceActionForm } from './WorkspaceActionForm';
import { transitionAuditAction, completeAuditAction } from '../../../actions';

export function AuditStateActions({
  auditId,
  transitions,
  canAct,
}: {
  auditId: string;
  transitions: readonly WorkspaceTransition[];
  canAct: boolean;
}) {
  if (!canAct || transitions.length === 0) return null;

  const canComplete = transitions.some((t) => t.to === 'completed');
  const others = transitions.filter((t) => t.to !== 'completed');

  return (
    <div className="aw-stateactions">
      {others.map((t) => (
        <WorkspaceActionForm
          key={t.to}
          action={transitionAuditAction}
          hidden={{ auditId, to: t.to }}
          button={t.label}
          variant="ghost"
          className="aw-stateactions__form"
        >
          {t.to === 'cancelled' && (
            <label className="field">
              <span className="field__label">Motivo</span>
              <input name="reason" placeholder="Motivo de la cancelación" />
            </label>
          )}
        </WorkspaceActionForm>
      ))}

      {canComplete && (
        <details className="aw-disclosure aw-disclosure--accent">
          <summary>Completar auditoría</summary>
          <WorkspaceActionForm
            action={completeAuditAction}
            hidden={{ auditId }}
            button="Completar auditoría"
            variant="primary"
          >
            <p className="aw-note aw-note--soft">
              El servidor verifica el readiness (preparación íntegra y sin requisitos pendientes)
              antes de cerrar. Si falta algo, se mostrará el motivo exacto.
            </p>
            <label className="field field--full">
              <span className="field__label">Conclusión (opcional)</span>
              <textarea name="conclusion" rows={2} />
            </label>
          </WorkspaceActionForm>
        </details>
      )}
    </div>
  );
}

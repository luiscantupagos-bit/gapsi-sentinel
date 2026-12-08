'use client';

/**
 * AUDIT-005 §19/§19.1/§20/§20.1 — Cajón (drawer) de hallazgo. Muestra el resumen
 * del hallazgo con la taxonomía EXISTENTE (clasificación/severidad/estado), el
 * requisito asociado y la CAPA. Permite convertir a CAPA de forma idempotente
 * (convertFindingToCapaAction) y enlaza al detalle completo y al módulo CAPA
 * (no recrea el 8D). Accesible: role="dialog", foco atrapado, Escape y retorno de
 * foco al cerrar. Componente UNIVERSAL.
 */
import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  FindingClassBadge,
  FindingStatusBadge,
  severityLabel,
} from '../../../_components/AuditBits';
import { capaHref, findingHref, fmtDate, type WorkspaceFinding } from './workspace-shared';
import { WorkspaceActionForm } from './WorkspaceActionForm';
import { convertFindingToCapaAction } from '../../../actions';

export function AuditFindingDrawer({
  finding,
  canAct,
  onClose,
}: {
  finding: WorkspaceFinding | null;
  canAct: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const open = finding !== null;

  // Foco inicial + retorno de foco al cerrar.
  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.focus();
    return () => {
      restoreRef.current?.focus?.();
    };
  }, [open]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  if (!finding) return null;

  return (
    <div className="aw-drawer-overlay" onClick={onClose}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={panelRef}
        className="aw-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="aw-drawer-title"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="aw-drawer__head">
          <div>
            <span className="mono aw-drawer__folio">{finding.folio}</span>
            <h2 id="aw-drawer-title">{finding.title}</h2>
          </div>
          <button type="button" className="aw-drawer__close" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </header>

        <dl className="aw-drawer__facts">
          <div>
            <dt>Clasificación</dt>
            <dd>
              <FindingClassBadge classification={finding.classification} />
            </dd>
          </div>
          <div>
            <dt>Severidad</dt>
            <dd>{severityLabel(finding.severity)}</dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd>
              <FindingStatusBadge status={finding.status} />
            </dd>
          </div>
          <div>
            <dt>Requisito</dt>
            <dd className="mono">{finding.requirementCode ?? 'No asociado a un requisito'}</dd>
          </div>
          <div>
            <dt>Registrado</dt>
            <dd>{fmtDate(finding.createdAt) ?? '—'}</dd>
          </div>
        </dl>

        {finding.description?.trim() && (
          <div className="aw-drawer__section">
            <h3 className="aw-drawer__subtitle">Descripción</h3>
            <p className="small">{finding.description}</p>
          </div>
        )}
        <div className="aw-drawer__section">
          <h3 className="aw-drawer__subtitle">Evidencia objetiva</h3>
          {finding.objectiveEvidence?.trim() ? (
            <p className="small">{finding.objectiveEvidence}</p>
          ) : (
            <p className="aw-note aw-note--warning small" role="note">
              Sin evidencia objetiva registrada. Un hallazgo debería sustentarse en evidencia.
            </p>
          )}
        </div>

        <div className="aw-drawer__actions">
          <Link className="button button--ghost" href={findingHref(finding.id)}>
            Ver detalle completo
          </Link>
          {finding.capaId ? (
            <Link className="button button--ghost" href={capaHref(finding.capaId)}>
              Ver CAPA vinculada
            </Link>
          ) : (
            canAct &&
            finding.capaEligibility !== 'not_applicable' && (
              <WorkspaceActionForm
                action={convertFindingToCapaAction}
                hidden={{ findingId: finding.id }}
                button="Convertir en CAPA"
                variant="primary"
              />
            )
          )}
        </div>
        {!finding.capaId && finding.capaEligibility === 'not_applicable' && (
          <p className="muted small" role="note">
            Esta clasificación (fortaleza o evidencia insuficiente) no es convertible a CAPA.
          </p>
        )}
        {!finding.capaId && finding.capaEligibility === 'required' && (
          <p className="aw-note aw-note--warning small" role="note">
            No conformidad sin CAPA: requiere una acción correctiva.
          </p>
        )}

        <p className="muted small">
          El detalle completo (descripción, evidencia, relaciones, historial y seguimiento) y la
          gestión 8D viven en el módulo de hallazgos y CAPA; este panel enlaza a ellos sin
          duplicarlos.
        </p>
      </div>
    </div>
  );
}

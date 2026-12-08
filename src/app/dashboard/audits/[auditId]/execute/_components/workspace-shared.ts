/**
 * AUDIT-005 — Helpers client-safe y tipos del workspace de ejecución.
 *
 * Los tipos se re-exportan como `import type` desde el loader de servidor
 * (@/server/audit-workspace): al ser sólo-tipo el compilador los borra y NO
 * arrastra código de servidor al bundle de cliente. Las utilidades aquí son
 * PURAS (sin estado, sin dependencias de servidor) y deterministas.
 */
import type { UiTone } from '../../../../_components/ui-kit';
import type {
  AuditWorkspaceData,
  WorkspaceRequirement,
  WorkspaceSection,
  WorkspaceFinding,
  WorkspaceEvidence,
  WorkspaceTransition,
  WorkspaceAttention,
  WorkspaceFindingSummary,
} from '@/server/audit-workspace';

export type {
  AuditWorkspaceData,
  WorkspaceRequirement,
  WorkspaceSection,
  WorkspaceFinding,
  WorkspaceEvidence,
  WorkspaceTransition,
  WorkspaceAttention,
  WorkspaceFindingSummary,
};

/** Pestañas del workspace. */
export type WorkspaceTab = 'summary' | 'requirements' | 'findings' | 'evidence' | 'pending';

/**
 * Control de evaluación (§8.1): 5 resultados primarios con etiquetas de auditor.
 * Mapea a los códigos canónicos de CHECKLIST_RESULTS vía setChecklistResult
 * (nunca BD directa). Los resultados «evidencia_insuficiente»/«verificacion_campo»
 * son estados válidos del dominio que el badge canónico siempre muestra aunque no
 * estén en el control; «verificación en campo» se captura además como bandera.
 */
export const RESULT_SEGMENTS: ReadonlyArray<{
  readonly code: string;
  readonly label: string;
  readonly tone: UiTone;
}> = [
  { code: 'conforme', label: 'Cumple', tone: 'success' },
  { code: 'parcial', label: 'Parcial', tone: 'warning' },
  { code: 'no_conforme', label: 'No cumple', tone: 'danger' },
  { code: 'no_aplica', label: 'No aplica', tone: 'neutral' },
  { code: 'no_evaluado', label: 'Pendiente', tone: 'info' },
];

/** Tono semántico (no sólo color) para un resultado del checklist. */
export function resultTone(result: string): UiTone {
  switch (result) {
    case 'conforme':
      return 'success';
    case 'parcial':
    case 'evidencia_insuficiente':
      return 'warning';
    case 'no_conforme':
      return 'danger';
    case 'no_aplica':
      return 'neutral';
    default:
      return 'info'; // no_evaluado, verificacion_campo
  }
}

/** Glifo textual del estado (refuerza el color, accesibilidad §36). */
export function resultGlyph(result: string): string {
  switch (result) {
    case 'conforme':
      return '✓';
    case 'parcial':
      return '◐';
    case 'no_conforme':
      return '✕';
    case 'no_aplica':
      return '⊘';
    case 'evidencia_insuficiente':
      return '?';
    case 'verificacion_campo':
      return '⚑';
    default:
      return '○'; // no_evaluado
  }
}

/** Tono por clasificación de hallazgo (semántico, no sólo color). */
export function findingTone(classification: string): UiTone {
  switch (classification) {
    case 'major_nc':
      return 'danger';
    case 'minor_nc':
      return 'warning';
    case 'observation':
      return 'info';
    case 'improvement':
      return 'info';
    case 'strength':
      return 'success';
    default:
      return 'neutral'; // insufficient_evidence
  }
}

/**
 * Formato de fecha DETERMINISTA y sin locale (evita desajustes de hidratación
 * servidor/cliente; cf. gotcha del gauge). Toma la parte YYYY-MM-DD del ISO.
 */
export function fmtDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  return iso.length >= 10 ? iso.slice(0, 10) : iso;
}

/** Href a un hallazgo. */
export function findingHref(id: string): string {
  return `/dashboard/audits/findings/${id}`;
}

/** Href a una CAPA. */
export function capaHref(id: string): string {
  return `/dashboard/capa/${id}`;
}

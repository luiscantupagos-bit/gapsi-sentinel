/**
 * CONTRATO DE MAPEO DE TRANSICIÓN ENTRE VERSIONES DE FRAMEWORK (AUDIT-001).
 *
 * Permite describir cómo cambian los requisitos de una `FrameworkVersion` A a una
 * `FrameworkVersion` B (p. ej. ISO 9001:2015 → ISO 9001:2026). SÓLO arquitectura:
 * AUDIT-001 NO importa contenido de versiones futuras.
 *
 * Dominio puro, sin BD ni dependencias.
 */

export const TRANSITION_CHANGE_TYPES = [
  'added',
  'removed',
  'modified',
  'unchanged',
  'merged',
  'split',
  'renumbered',
] as const;
export type TransitionChangeType = (typeof TRANSITION_CHANGE_TYPES)[number];

export const TRANSITION_IMPACTS = ['none', 'low', 'medium', 'high'] as const;
export type TransitionImpact = (typeof TRANSITION_IMPACTS)[number];

export const TRANSITION_CONFIDENCE = ['draft', 'reviewed', 'confirmed'] as const;
export type TransitionConfidence = (typeof TRANSITION_CONFIDENCE)[number];

export interface TransitionEntry {
  readonly changeType: TransitionChangeType;
  /** logicalId del requisito en la versión origen (ausente si `added`). */
  readonly sourceRequirementLogicalId?: string;
  /** logicalId del requisito en la versión destino (ausente si `removed`). */
  readonly targetRequirementLogicalId?: string;
  readonly description?: string;
  readonly impact?: TransitionImpact;
  readonly recommendedAction?: string;
  readonly confidence?: TransitionConfidence;
  readonly source?: string;
}

export interface TransitionMapping {
  readonly sourceVersionLabel: string;
  readonly targetVersionLabel: string;
  readonly entries: readonly TransitionEntry[];
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

/** Valida un mapeo de transición. Devuelve lista de problemas (vacía = válido). */
export function validateTransitionMapping(input: unknown): string[] {
  const issues: string[] = [];
  if (!input || typeof input !== 'object') return ['El mapeo de transición no es un objeto.'];
  const m = input as Partial<TransitionMapping>;

  if (!isNonEmptyString(m.sourceVersionLabel)) issues.push('sourceVersionLabel requerido.');
  if (!isNonEmptyString(m.targetVersionLabel)) issues.push('targetVersionLabel requerido.');

  const entries = Array.isArray(m.entries) ? m.entries : null;
  if (!entries) {
    issues.push('entries debe ser un arreglo.');
    return issues;
  }

  for (const [i, e] of entries.entries()) {
    const at = `entrada[${i}]`;
    if (!(TRANSITION_CHANGE_TYPES as readonly string[]).includes(e?.changeType)) {
      issues.push(`${at}: changeType inválido: ${String(e?.changeType)}.`);
      continue;
    }
    const hasSource = isNonEmptyString(e.sourceRequirementLogicalId);
    const hasTarget = isNonEmptyString(e.targetRequirementLogicalId);
    switch (e.changeType) {
      case 'added':
        if (!hasTarget) issues.push(`${at}: "added" requiere targetRequirementLogicalId.`);
        if (hasSource) issues.push(`${at}: "added" no debe tener source.`);
        break;
      case 'removed':
        if (!hasSource) issues.push(`${at}: "removed" requiere sourceRequirementLogicalId.`);
        if (hasTarget) issues.push(`${at}: "removed" no debe tener target.`);
        break;
      case 'modified':
      case 'unchanged':
      case 'renumbered':
        if (!hasSource || !hasTarget) {
          issues.push(`${at}: "${e.changeType}" requiere source y target.`);
        }
        break;
      case 'merged':
        if (!hasTarget) issues.push(`${at}: "merged" requiere target.`);
        break;
      case 'split':
        if (!hasSource) issues.push(`${at}: "split" requiere source.`);
        break;
    }
    if (e.impact !== undefined && !(TRANSITION_IMPACTS as readonly string[]).includes(e.impact)) {
      issues.push(`${at}: impact inválido: ${String(e.impact)}.`);
    }
    if (
      e.confidence !== undefined &&
      !(TRANSITION_CONFIDENCE as readonly string[]).includes(e.confidence)
    ) {
      issues.push(`${at}: confidence inválido: ${String(e.confidence)}.`);
    }
  }
  return issues;
}

export function isValidTransitionMapping(input: unknown): input is TransitionMapping {
  return validateTransitionMapping(input).length === 0;
}

export class TransitionMappingError extends Error {
  constructor(public readonly issues: string[]) {
    super(`Mapeo de transición inválido: ${issues.join(' ')}`);
    this.name = 'TransitionMappingError';
  }
}

export function parseTransitionMapping(input: unknown): TransitionMapping {
  const issues = validateTransitionMapping(input);
  if (issues.length) throw new TransitionMappingError(issues);
  return input as TransitionMapping;
}

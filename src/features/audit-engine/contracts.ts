/**
 * CONTRATOS DE INVARIANTES DEL AUDIT ENGINE (AUDIT-001). Dominio puro.
 *
 * Cubre:
 *  - inmutabilidad de versión publicada (no editar in-place);
 *  - binding de versión EXACTA (nunca "última versión");
 *  - justificación obligatoria de "No aplica" según configuración;
 *  - separación entre EVALUACIÓN de requisito y HALLAZGO;
 *  - estrategia de integración con el CAPA existente (sin sistema paralelo).
 *
 * Estos contratos documentan y hacen ejecutables las reglas; las entidades
 * persistidas son las ya existentes en Prisma (ver `docs/audit-engine/domain-audit.md`).
 */

import { type FrameworkVersionStatus } from './framework-package';

// ---------------------------------------------------------------------------
// Inmutabilidad y binding de versión exacta
// ---------------------------------------------------------------------------

/** Estados en los que una versión de framework NO puede editarse in-place. */
export const IMMUTABLE_VERSION_STATUSES: readonly FrameworkVersionStatus[] = [
  'published',
  'archived',
];

export function isVersionImmutable(status: FrameworkVersionStatus): boolean {
  return IMMUTABLE_VERSION_STATUSES.includes(status);
}

export function canEditVersionContent(status: FrameworkVersionStatus): boolean {
  return status === 'draft';
}

export class ImmutableVersionError extends Error {
  constructor(status: FrameworkVersionStatus) {
    super(`La versión en estado "${status}" es inmutable; crea una nueva versión.`);
    this.name = 'ImmutableVersionError';
  }
}

/** Guarda: lanza si se intenta mutar el contenido de una versión inmutable. */
export function assertVersionEditable(status: FrameworkVersionStatus): void {
  if (!canEditVersionContent(status)) throw new ImmutableVersionError(status);
}

export class MissingExactVersionBindingError extends Error {
  constructor() {
    super('La auditoría en ejecución debe referenciar una versión de framework EXACTA.');
    this.name = 'MissingExactVersionBindingError';
  }
}

/**
 * Binding de versión exacta. Una auditoría que ha iniciado ejecución debe
 * referenciar un `templateVersionId` concreto (y, por trazabilidad, snapshots),
 * NUNCA resolverse contra la "última" versión del framework.
 */
export function assertExactVersionBinding(input: {
  readonly templateVersionId?: string | null;
  readonly executionStarted: boolean;
}): void {
  if (input.executionStarted && !input.templateVersionId) {
    throw new MissingExactVersionBindingError();
  }
}

// ---------------------------------------------------------------------------
// Justificación de "No aplica"
// ---------------------------------------------------------------------------

export interface NotApplicableJustification {
  readonly reason?: string | null;
  readonly basis?: string | null;
  readonly decidedBy?: string | null;
  readonly date?: string | null;
}

export interface NotApplicablePolicy {
  /** Si el package exige justificar los "No aplica". */
  readonly requireJustification: boolean;
  /** Campos exigidos cuando `requireJustification` es true. */
  readonly requiredFields?: ReadonlyArray<keyof NotApplicableJustification>;
}

const DEFAULT_NA_FIELDS: ReadonlyArray<keyof NotApplicableJustification> = ['reason', 'decidedBy'];

/**
 * Valida la justificación de un "No aplica" según la política. Devuelve problemas
 * (vacío = válido). Nunca permite NA silencioso cuando el package lo exige.
 */
export function validateNotApplicable(
  input: NotApplicableJustification,
  policy: NotApplicablePolicy,
): string[] {
  if (!policy.requireJustification) return [];
  const required = policy.requiredFields ?? DEFAULT_NA_FIELDS;
  const issues: string[] = [];
  for (const field of required) {
    const value = input[field];
    if (typeof value !== 'string' || value.trim().length === 0) {
      issues.push(`"No aplica" requiere ${field}.`);
    }
  }
  return issues;
}

// ---------------------------------------------------------------------------
// Separación EVALUACIÓN ↔ HALLAZGO
// ---------------------------------------------------------------------------

/**
 * Resultado de EVALUAR un requisito (una por requisito y auditoría). Corresponde
 * a `AuditChecklistItem.result`. NO es un hallazgo.
 */
export interface RequirementEvaluation {
  readonly requirementLogicalId: string;
  readonly status: string;
  readonly observations?: string;
  readonly evaluatedBy?: string;
  readonly evaluatedAt?: string;
}

/** Clasificaciones de hallazgo compatibles con `AuditFinding.classification`. */
export const FINDING_CLASSIFICATIONS = [
  'major_nc',
  'minor_nc',
  'observation',
  'improvement',
  'strength',
  'insufficient_evidence',
] as const;
export type FindingClassification = (typeof FINDING_CLASSIFICATIONS)[number];

/**
 * Un HALLAZGO (corresponde a `AuditFinding`). Relacionado con una evaluación pero
 * ENTIDAD DISTINTA: una evaluación "no conforme" puede producir CERO, UNO o VARIOS
 * hallazgos, reclasificables y con cierre independiente.
 */
export interface AuditFindingContract {
  readonly findingLogicalRef: string;
  /** Requisito(s) relacionados; varios hallazgos pueden citar el mismo requisito. */
  readonly requirementLogicalIds: readonly string[];
  readonly classification: FindingClassification;
  readonly title: string;
}

/**
 * Sugiere (NO crea) una clasificación de hallazgo a partir del estado de la
 * evaluación. La creación del hallazgo es una acción humana explícita.
 */
export function suggestFindingClassification(status: string): FindingClassification | null {
  switch (status) {
    case 'no_conforme':
      return 'minor_nc';
    case 'evidencia_insuficiente':
      return 'insufficient_evidence';
    case 'parcial':
      return 'observation';
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Integración con el CAPA existente (sin sistema paralelo)
// ---------------------------------------------------------------------------

/**
 * Describe cómo un hallazgo se conecta al CAPA EXISTENTE. No crea un sistema
 * nuevo: reutiliza `Capa` (sourceType `audit_nc`, campo `findingId`), el campo
 * `AuditFinding.capaId` y `AuditFindingRelation` (relationType `capa`).
 */
export interface FindingCapaLink {
  readonly findingLogicalRef: string;
  readonly capaId: string | null;
  /** sourceType con el que se abriría la CAPA desde un hallazgo de auditoría. */
  readonly capaSourceType: 'audit_nc';
  readonly relationType: 'capa';
}

/** Clasificaciones que, por norma, demandan abrir una CAPA formal. */
const CAPA_REQUIRED_CLASSIFICATIONS: readonly FindingClassification[] = ['major_nc', 'minor_nc'];

export function findingRequiresCapa(classification: FindingClassification): boolean {
  return CAPA_REQUIRED_CLASSIFICATIONS.includes(classification);
}

export function describeFindingCapaLink(finding: {
  readonly findingLogicalRef: string;
  readonly capaId?: string | null;
}): FindingCapaLink {
  return {
    findingLogicalRef: finding.findingLogicalRef,
    capaId: finding.capaId ?? null,
    capaSourceType: 'audit_nc',
    relationType: 'capa',
  };
}

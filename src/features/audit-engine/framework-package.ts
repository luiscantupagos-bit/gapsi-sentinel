/**
 * CONTRATO UNIVERSAL DE FRAMEWORK PACKAGE (AUDIT-001).
 *
 * Un *Framework Package* es el CONTENIDO importable y versionado de un marco
 * normativo (catálogo), NO una auditoría. Describe metadatos, secciones,
 * requisitos (ricos), preguntas opcionales, configuración de scoring y mapeos de
 * transición entre versiones.
 *
 * Separación estricta CATÁLOGO vs EJECUCIÓN: un package define QUÉ se audita; la
 * `Audit` + `AuditRequirementSnapshot` + `AuditChecklistItem` existentes definen
 * una EJECUCIÓN concreta, ligada a una versión INMUTABLE.
 *
 * Decisión de arquitectura: el repositorio no usa `zod` y valida con funciones
 * puras (`validate*(): string[]`). Para no introducir una dependencia nueva
 * (AGENTS.md §2), este contrato se valida con un validador puro equivalente que
 * ofrece `validate`, `parse` y rechazo de packages inválidos. Cambiar a `zod` es
 * reversible si se aprueba.
 */

import { type ScoringConfig, validateScoringConfig } from './scoring';
import { type TransitionMapping, validateTransitionMapping } from './transitions';

export const FRAMEWORK_VERSION_STATUSES = ['draft', 'published', 'archived'] as const;
export type FrameworkVersionStatus = (typeof FRAMEWORK_VERSION_STATUSES)[number];

export const QUESTION_TYPES = ['yes_no', 'single_choice', 'text'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export interface FrameworkMeta {
  readonly code: string;
  readonly name: string;
  readonly publisher?: string;
  readonly category?: string;
  readonly description?: string;
}

export interface FrameworkVersionMeta {
  readonly versionLabel: string;
  readonly edition?: string;
  /** Fecha de entrada en vigor en ISO-8601 (YYYY-MM-DD). */
  readonly effectiveDate?: string;
  readonly status: FrameworkVersionStatus;
  /** Referencia/fuente del contenido (paráfrasis autorizada, licencia, etc.). */
  readonly sourceReference?: string;
}

export interface SectionDefinition {
  readonly logicalId: string;
  readonly code: string;
  readonly title: string;
  readonly position: number;
  readonly weight?: number;
}

/**
 * Definición RICA de requisito. No todos los marcos usan todos los campos; sólo
 * `logicalId`, `sectionLogicalId`, `code`, `title` y `position` son obligatorios.
 */
export interface RequirementDefinition {
  readonly logicalId: string;
  readonly sectionLogicalId: string;
  readonly code: string;
  readonly title: string;
  readonly position: number;
  readonly summary?: string;
  readonly requirementText?: string;
  readonly documentedInformation?: string;
  readonly auditGuidance?: string;
  readonly expectedEvidence?: string;
  readonly documents?: readonly string[];
  readonly records?: readonly string[];
  readonly interviews?: readonly string[];
  readonly observations?: readonly string[];
  readonly indicators?: readonly string[];
  readonly acceptableEvidence?: readonly string[];
  readonly commonGaps?: readonly string[];
  readonly possibleNonconformities?: readonly string[];
  readonly suggestedEvidence?: readonly string[];
  readonly auditQuestions?: readonly string[];
  readonly relatedProcesses?: readonly string[];
  readonly sectorNotes?: string;
  readonly critical?: boolean;
  /** Regla de aplicabilidad declarativa (ver `contracts.ts`). */
  readonly applicabilityRule?: string;
}

export interface OptionDefinition {
  readonly code: string;
  readonly label: string;
  /** Fracción de cumplimiento en [0,1]. */
  readonly scoreFraction: number;
  readonly position: number;
}

export interface QuestionDefinition {
  readonly logicalId: string;
  readonly requirementLogicalId: string;
  readonly code: string;
  readonly prompt: string;
  readonly questionType: QuestionType;
  readonly position: number;
  readonly weight?: number;
  readonly critical?: boolean;
  readonly allowsNotApplicable?: boolean;
  readonly isScored?: boolean;
  readonly options?: readonly OptionDefinition[];
}

export interface FrameworkPackage {
  readonly framework: FrameworkMeta;
  readonly version: FrameworkVersionMeta;
  readonly scoring: ScoringConfig;
  readonly sections: readonly SectionDefinition[];
  readonly requirements: readonly RequirementDefinition[];
  readonly questions?: readonly QuestionDefinition[];
  readonly transitionMappings?: readonly TransitionMapping[];
}

export class FrameworkPackageError extends Error {
  constructor(public readonly issues: string[]) {
    super(`Framework package inválido: ${issues.join(' ')}`);
    this.name = 'FrameworkPackageError';
  }
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function pushDuplicates(values: string[], label: string, issues: string[]): void {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const v of values) {
    if (seen.has(v)) dup.add(v);
    seen.add(v);
  }
  for (const d of dup) issues.push(`${label} duplicado: "${d}".`);
}

/**
 * Valida un package candidato (forma desconocida). Devuelve la lista de
 * problemas; vacía significa válido. No lanza.
 */
export function validateFrameworkPackage(input: unknown): string[] {
  const issues: string[] = [];
  if (!input || typeof input !== 'object') {
    return ['El package no es un objeto.'];
  }
  const pkg = input as Partial<FrameworkPackage>;

  // --- Framework ---
  if (!pkg.framework || typeof pkg.framework !== 'object') {
    issues.push('Falta `framework`.');
  } else {
    if (!isNonEmptyString(pkg.framework.code)) issues.push('framework.code requerido.');
    if (!isNonEmptyString(pkg.framework.name)) issues.push('framework.name requerido.');
  }

  // --- Version ---
  if (!pkg.version || typeof pkg.version !== 'object') {
    issues.push('Falta `version`.');
  } else {
    if (!isNonEmptyString(pkg.version.versionLabel)) issues.push('version.versionLabel requerido.');
    if (!(FRAMEWORK_VERSION_STATUSES as readonly string[]).includes(pkg.version.status)) {
      issues.push(`version.status inválido: ${String(pkg.version.status)}.`);
    }
    if (
      pkg.version.effectiveDate !== undefined &&
      !/^\d{4}-\d{2}-\d{2}$/.test(String(pkg.version.effectiveDate))
    ) {
      issues.push('version.effectiveDate debe ser YYYY-MM-DD.');
    }
  }

  // --- Scoring ---
  if (!pkg.scoring || typeof pkg.scoring !== 'object') {
    issues.push('Falta `scoring`.');
  } else {
    for (const s of validateScoringConfig(pkg.scoring as ScoringConfig))
      issues.push(`scoring: ${s}`);
  }

  // --- Sections ---
  const sections = Array.isArray(pkg.sections) ? pkg.sections : [];
  if (sections.length === 0) issues.push('El package no tiene secciones.');
  const sectionLogicalIds: string[] = [];
  const sectionCodes: string[] = [];
  for (const [i, s] of sections.entries()) {
    const at = `sección[${i}]`;
    if (!isNonEmptyString(s?.logicalId)) issues.push(`${at}: logicalId requerido.`);
    else sectionLogicalIds.push(s.logicalId);
    if (!isNonEmptyString(s?.code)) issues.push(`${at}: code requerido.`);
    else sectionCodes.push(s.code);
    if (!isNonEmptyString(s?.title)) issues.push(`${at}: title requerido.`);
    if (typeof s?.position !== 'number') issues.push(`${at}: position numérica requerida.`);
  }
  pushDuplicates(sectionLogicalIds, 'sección.logicalId', issues);
  pushDuplicates(sectionCodes, 'sección.code', issues);
  const sectionIdSet = new Set(sectionLogicalIds);

  // --- Requirements ---
  const requirements = Array.isArray(pkg.requirements) ? pkg.requirements : [];
  if (requirements.length === 0) issues.push('El package no tiene requisitos.');
  const reqLogicalIds: string[] = [];
  const reqCodes: string[] = [];
  for (const [i, r] of requirements.entries()) {
    const at = `requisito[${i}]`;
    if (!isNonEmptyString(r?.logicalId)) issues.push(`${at}: logicalId requerido.`);
    else reqLogicalIds.push(r.logicalId);
    if (!isNonEmptyString(r?.code)) issues.push(`${at}: code requerido.`);
    else reqCodes.push(r.code);
    if (!isNonEmptyString(r?.title)) issues.push(`${at}: title requerido.`);
    if (typeof r?.position !== 'number') issues.push(`${at}: position numérica requerida.`);
    if (!isNonEmptyString(r?.sectionLogicalId)) {
      issues.push(`${at}: sectionLogicalId requerido.`);
    } else if (!sectionIdSet.has(r.sectionLogicalId)) {
      issues.push(`${at}: sectionLogicalId "${r.sectionLogicalId}" no existe entre las secciones.`);
    }
  }
  pushDuplicates(reqLogicalIds, 'requisito.logicalId', issues);
  pushDuplicates(reqCodes, 'requisito.code', issues);
  const reqIdSet = new Set(reqLogicalIds);

  // --- Questions (opcional) ---
  if (pkg.questions !== undefined) {
    const questions = Array.isArray(pkg.questions) ? pkg.questions : [];
    const qLogicalIds: string[] = [];
    for (const [i, q] of questions.entries()) {
      const at = `pregunta[${i}]`;
      if (!isNonEmptyString(q?.logicalId)) issues.push(`${at}: logicalId requerido.`);
      else qLogicalIds.push(q.logicalId);
      if (!isNonEmptyString(q?.code)) issues.push(`${at}: code requerido.`);
      if (!isNonEmptyString(q?.prompt)) issues.push(`${at}: prompt requerido.`);
      if (!(QUESTION_TYPES as readonly string[]).includes(q?.questionType)) {
        issues.push(`${at}: questionType inválido: ${String(q?.questionType)}.`);
      }
      if (!isNonEmptyString(q?.requirementLogicalId)) {
        issues.push(`${at}: requirementLogicalId requerido.`);
      } else if (!reqIdSet.has(q.requirementLogicalId)) {
        issues.push(`${at}: requirementLogicalId "${q.requirementLogicalId}" no existe.`);
      }
      if (q?.questionType === 'single_choice') {
        const options = Array.isArray(q.options) ? q.options : [];
        if (options.length === 0) issues.push(`${at}: single_choice requiere al menos una opción.`);
        for (const [j, o] of options.entries()) {
          if (typeof o?.scoreFraction !== 'number' || o.scoreFraction < 0 || o.scoreFraction > 1) {
            issues.push(`${at}.opción[${j}]: scoreFraction debe estar en [0,1].`);
          }
        }
      }
    }
    pushDuplicates(qLogicalIds, 'pregunta.logicalId', issues);
  }

  // --- Transition mappings (opcional) ---
  if (pkg.transitionMappings !== undefined) {
    const mappings = Array.isArray(pkg.transitionMappings) ? pkg.transitionMappings : [];
    for (const [i, m] of mappings.entries()) {
      for (const s of validateTransitionMapping(m)) issues.push(`transición[${i}]: ${s}`);
    }
  }

  return issues;
}

export function isValidFrameworkPackage(input: unknown): input is FrameworkPackage {
  return validateFrameworkPackage(input).length === 0;
}

/**
 * Parsea y valida un package. Devuelve el package tipado o lanza
 * `FrameworkPackageError` con la lista de problemas (rechazo de packages inválidos).
 */
export function parseFrameworkPackage(input: unknown): FrameworkPackage {
  const issues = validateFrameworkPackage(input);
  if (issues.length) throw new FrameworkPackageError(issues);
  return input as FrameworkPackage;
}

/** Ordena secciones y requisitos por `position` (estable), sin mutar la entrada. */
export function sortPackageContent(pkg: FrameworkPackage): FrameworkPackage {
  const sections = [...pkg.sections].sort((a, b) => a.position - b.position);
  const requirements = [...pkg.requirements].sort((a, b) => a.position - b.position);
  const questions = pkg.questions
    ? [...pkg.questions].sort((a, b) => a.position - b.position)
    : undefined;
  return { ...pkg, sections, requirements, questions };
}

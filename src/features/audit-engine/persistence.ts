/**
 * PERSISTENCIA — canonicalización, hash y round-trip de metadata (AUDIT-002).
 * Dominio PURO (sin BD). Separa: canonicalización → hash → (io de guía/scoring/
 * metadata). La persistencia transaccional vive en `src/server/framework-import.ts`.
 */

import { createHash } from 'node:crypto';
import { type FrameworkPackage, type RequirementDefinition } from './framework-package';
import { type ScoringConfig, validateScoringConfig } from './scoring';

// ---------------------------------------------------------------------------
// Canonicalización + hash determinista
// ---------------------------------------------------------------------------

/** JSON canónico: claves de objeto ordenadas; arreglos conservan su orden. */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

/**
 * Representación canónica, SÓLO de contenido, independiente de:
 * - ids de BD y `logicalId` (handles de autoría, no contenido);
 * - timestamps / UUID generados;
 * - orden incidental de claves JSON (se ordenan).
 * Las entidades se ordenan por su `code` normativo.
 */
export function canonicalizeFrameworkPackage(pkg: FrameworkPackage): Record<string, unknown> {
  const sections = [...pkg.sections]
    .sort((a, b) => a.code.localeCompare(b.code))
    .map((s) => ({ code: s.code, title: s.title, weight: s.weight }));

  const sectionCodeById = new Map(pkg.sections.map((s) => [s.logicalId, s.code]));

  const requirements = [...pkg.requirements]
    .map((r) => ({ ...r, _sectionCode: sectionCodeById.get(r.sectionLogicalId) ?? '' }))
    .sort((a, b) => a._sectionCode.localeCompare(b._sectionCode) || a.code.localeCompare(b.code))
    .map((r) => ({
      sectionCode: r._sectionCode,
      code: r.code,
      title: r.title,
      summary: r.summary,
      critical: r.critical ?? false,
      guidance: extractRequirementGuidance(r),
    }));

  const reqCodeById = new Map(pkg.requirements.map((r) => [r.logicalId, r.code]));

  const questions = (pkg.questions ? [...pkg.questions] : [])
    .map((q) => ({ ...q, _reqCode: reqCodeById.get(q.requirementLogicalId) ?? '' }))
    .sort((a, b) => a._reqCode.localeCompare(b._reqCode) || a.code.localeCompare(b.code))
    .map((q) => ({
      requirementCode: q._reqCode,
      code: q.code,
      prompt: q.prompt,
      questionType: q.questionType,
      weight: q.weight ?? 1,
      critical: q.critical ?? false,
      allowsNotApplicable: q.allowsNotApplicable ?? false,
      isScored: q.isScored ?? q.questionType !== 'text',
      options: [...(q.options ?? [])]
        .sort((a, b) => a.code.localeCompare(b.code))
        .map((o) => ({ code: o.code, label: o.label, scoreFraction: o.scoreFraction })),
    }));

  return {
    framework: {
      code: pkg.framework.code,
      name: pkg.framework.name,
      publisher: pkg.framework.publisher,
      category: pkg.framework.category,
      description: pkg.framework.description,
    },
    version: {
      versionLabel: pkg.version.versionLabel,
      edition: pkg.version.edition,
      effectiveDate: pkg.version.effectiveDate,
    },
    scoring: pkg.scoring,
    sections,
    requirements,
    questions,
  };
}

/** Hash SHA-256 determinista del contenido canónico del package. */
export function hashFrameworkPackage(pkg: FrameworkPackage): string {
  return createHash('sha256')
    .update(stableStringify(canonicalizeFrameworkPackage(pkg)))
    .digest('hex');
}

// ---------------------------------------------------------------------------
// Guía rica (round-trip con TemplateRequirement.guidance Json?)
// ---------------------------------------------------------------------------

const GUIDANCE_STRING_FIELDS = [
  'requirementText',
  'documentedInformation',
  'auditGuidance',
  'expectedEvidence',
  'sectorNotes',
  'applicabilityRule',
] as const;

const GUIDANCE_ARRAY_FIELDS = [
  'documents',
  'records',
  'interviews',
  'observations',
  'indicators',
  'acceptableEvidence',
  'commonGaps',
  'possibleNonconformities',
  'suggestedEvidence',
  'auditQuestions',
  'relatedProcesses',
] as const;

export type RequirementGuidance = Partial<
  Pick<
    RequirementDefinition,
    (typeof GUIDANCE_STRING_FIELDS)[number] | (typeof GUIDANCE_ARRAY_FIELDS)[number]
  >
>;

/**
 * Extrae la guía RICA de un requisito (sin duplicar code/title/description/critical,
 * que tienen columna propia). Devuelve null si no hay guía.
 */
export function extractRequirementGuidance(req: RequirementDefinition): RequirementGuidance | null {
  const out: Record<string, unknown> = {};
  for (const f of GUIDANCE_STRING_FIELDS) {
    const v = req[f];
    if (typeof v === 'string' && v.trim().length > 0) out[f] = v;
  }
  for (const f of GUIDANCE_ARRAY_FIELDS) {
    const v = req[f];
    if (Array.isArray(v) && v.length > 0) out[f] = [...v];
  }
  return Object.keys(out).length === 0 ? null : (out as RequirementGuidance);
}

/** Lee y valida la guía almacenada (Json de BD) a su tipo, sin casts ciegos. */
export function readRequirementGuidance(json: unknown): RequirementGuidance {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return {};
  const src = json as Record<string, unknown>;
  const out: RequirementGuidance = {};
  for (const f of GUIDANCE_STRING_FIELDS) {
    const v = src[f];
    if (typeof v === 'string') (out as Record<string, unknown>)[f] = v;
  }
  for (const f of GUIDANCE_ARRAY_FIELDS) {
    const v = src[f];
    if (Array.isArray(v) && v.every((x) => typeof x === 'string')) {
      (out as Record<string, unknown>)[f] = [...v];
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Scoring config (round-trip con TemplateVersion.scoringConfig Json?)
// ---------------------------------------------------------------------------

export class ScoringConfigReadError extends Error {
  constructor(public readonly issues: string[]) {
    super(`scoringConfig inválido en BD: ${issues.join(' ')}`);
    this.name = 'ScoringConfigReadError';
  }
}

/**
 * Lee la configuración de scoring persistida. Si es null, NO asume ISO: devuelve
 * una configuración explícita `no_score` (comportamiento neutro, documentado).
 * Si existe pero es inválida, lanza (nunca silenciosa).
 */
export function readScoringConfig(json: unknown): ScoringConfig {
  if (json === null || json === undefined) {
    return { method: 'no_score', statuses: {} };
  }
  if (typeof json !== 'object') {
    throw new ScoringConfigReadError(['no es un objeto.']);
  }
  const cfg = json as ScoringConfig;
  const issues = validateScoringConfig(cfg);
  if (issues.length) throw new ScoringConfigReadError(issues);
  return cfg;
}

// ---------------------------------------------------------------------------
// Source metadata (round-trip con TemplateVersion.sourceMetadata Json?)
// ---------------------------------------------------------------------------

const SOURCE_METADATA_FIELDS = [
  'sourceType',
  'sourceReference',
  'publisher',
  'licenseNote',
  'contentProvenance',
  'importedFrom',
  'packageVersion',
  'notes',
] as const;
export type SourceMetadataField = (typeof SOURCE_METADATA_FIELDS)[number];
export type SourceMetadata = Partial<Record<SourceMetadataField, string>>;

/**
 * Valida metadata de origen contra una lista blanca (NO es JSON arbitrario).
 * Rechaza claves desconocidas y valores no-string.
 */
export function validateSourceMetadata(input: unknown): string[] {
  if (input === null || input === undefined) return [];
  if (typeof input !== 'object' || Array.isArray(input))
    return ['sourceMetadata debe ser un objeto.'];
  const issues: string[] = [];
  const allowed = new Set<string>(SOURCE_METADATA_FIELDS);
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!allowed.has(key)) issues.push(`sourceMetadata: clave no permitida "${key}".`);
    else if (typeof value !== 'string') issues.push(`sourceMetadata.${key} debe ser string.`);
  }
  return issues;
}

export function readSourceMetadata(json: unknown): SourceMetadata {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return {};
  const src = json as Record<string, unknown>;
  const out: SourceMetadata = {};
  for (const f of SOURCE_METADATA_FIELDS) {
    const v = src[f];
    if (typeof v === 'string') out[f] = v;
  }
  return out;
}

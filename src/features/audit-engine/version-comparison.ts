/**
 * AUDIT-008 — MOTOR PURO de comparación entre dos FrameworkVersions del MISMO
 * framework (p. ej. ISO 9001:2015 → ISO 9001:2026).
 *
 * UNIVERSAL: no conoce ninguna norma concreta (no hay Iso9001TransitionEngine).
 * Reutiliza la taxonomía del contrato de transición (AUDIT-001, `transitions.ts`):
 * los mismos `TransitionChangeType` / `TransitionImpact` / `TransitionConfidence`.
 * NO crea una taxonomía paralela.
 *
 * IDENTIDAD = `code` del requisito. El catálogo persiste requisitos por `code`
 * único por versión (`logicalId` del package NO se persiste), así que el emparejamiento
 * estructural entre versiones se hace por `code`. Las relaciones N:1 / 1:N (merge /
 * split) y la metadata normativa curada (descripción, impacto, confianza, acción,
 * fuente) provienen de mapeos EXPLÍCITOS curados (fixture/package, marcados con
 * confianza), nunca inventados.
 *
 * Es puro y determinista (sin BD): el servidor lee las dos versiones y le pasa los
 * requisitos ya resueltos. SÓLO lectura: nunca muta auditorías/diagnósticos/snapshots.
 */
import {
  TRANSITION_CHANGE_TYPES,
  TRANSITION_CONFIDENCE,
  TRANSITION_IMPACTS,
  type TransitionChangeType,
  type TransitionConfidence,
  type TransitionImpact,
} from './transitions';

/** Requisito comparable (resuelto desde una TemplateVersion publicada). */
export interface ComparableRequirement {
  readonly code: string;
  readonly title: string;
  readonly sectionCode: string | null;
  readonly sectionTitle: string | null;
  /** Resumen/descripción para detectar «modified» vs «unchanged». */
  readonly summary?: string | null;
  readonly isCritical?: boolean;
}

/** Una versión comparable: etiqueta + sus requisitos. */
export interface ComparableVersion {
  readonly versionLabel: string;
  readonly requirements: readonly ComparableRequirement[];
}

/**
 * Mapeo EXPLÍCITO curado entre versiones, por `code` (no por logicalId, que no se
 * persiste). Soporta cardinalidades 1:1 / 1:N (split) / N:1 (merged) / 0:1 (added)
 * / 1:0 (removed). Reutiliza los enums del contrato.
 */
export interface RequirementTransition {
  readonly changeType: TransitionChangeType;
  readonly sourceCodes?: readonly string[];
  readonly targetCodes?: readonly string[];
  readonly description?: string;
  readonly impact?: TransitionImpact;
  readonly recommendedAction?: string;
  readonly confidence?: TransitionConfidence;
  readonly source?: string;
}

export interface VersionComparisonInput {
  readonly source: ComparableVersion;
  readonly target: ComparableVersion;
  /** Mapeos curados opcionales (overlay normativo). Si faltan, todo es estructural. */
  readonly mappings?: readonly RequirementTransition[];
}

/** Fila de comparación lista para la UI (origen/destino 0..N). */
export interface ComparisonRow {
  readonly changeType: TransitionChangeType;
  readonly sources: readonly ComparableRequirement[];
  readonly targets: readonly ComparableRequirement[];
  readonly description: string | null;
  readonly impact: TransitionImpact | null;
  readonly recommendedAction: string | null;
  readonly confidence: TransitionConfidence | null;
  readonly sourceReference: string | null;
  /** De dónde salió la fila: mapeo curado o inferencia estructural. */
  readonly origin: 'mapping' | 'structural';
}

export interface ComparisonSummary {
  readonly sourceTotal: number;
  readonly targetTotal: number;
  readonly unchanged: number;
  readonly modified: number;
  readonly added: number;
  readonly removed: number;
  readonly split: number;
  readonly merged: number;
  readonly renumbered: number;
  /** Requisitos origen con correspondencia en destino (no eliminados). */
  readonly mappedSource: number;
  readonly mappedTarget: number;
  readonly unmappedSource: number;
  readonly unmappedTarget: number;
  readonly sourceCoveragePct: number;
  readonly targetCoveragePct: number;
}

export type ComparisonIssueKind =
  | 'dangling_source'
  | 'dangling_target'
  | 'duplicate_source'
  | 'duplicate_target'
  | 'invalid_added'
  | 'invalid_removed'
  | 'invalid_split'
  | 'invalid_merged'
  | 'invalid_pair';

export interface ComparisonIssue {
  readonly kind: ComparisonIssueKind;
  readonly message: string;
  readonly code: string | null;
}

export interface FrameworkComparison {
  readonly source: { readonly versionLabel: string; readonly requirementCount: number };
  readonly target: { readonly versionLabel: string; readonly requirementCount: number };
  readonly rows: readonly ComparisonRow[];
  readonly summary: ComparisonSummary;
  readonly issues: readonly ComparisonIssue[];
}

function pct(n: number, d: number): number {
  return d === 0 ? 0 : Math.round((n / d) * 1000) / 10;
}

function sameContent(a: ComparableRequirement, b: ComparableRequirement): boolean {
  return (
    a.title.trim() === b.title.trim() &&
    (a.summary ?? '').trim() === (b.summary ?? '').trim() &&
    Boolean(a.isCritical) === Boolean(b.isCritical)
  );
}

/**
 * Valida un mapeo curado (semántica por changeType, §19). Devuelve problemas
 * (vacío = válido) SIN tocar los conjuntos de versión (eso se valida al comparar).
 */
export function validateRequirementTransition(t: RequirementTransition): string[] {
  const issues: string[] = [];
  if (!(TRANSITION_CHANGE_TYPES as readonly string[]).includes(t.changeType)) {
    return [`changeType inválido: ${String(t.changeType)}.`];
  }
  const src = t.sourceCodes ?? [];
  const tgt = t.targetCodes ?? [];
  switch (t.changeType) {
    case 'added':
      if (tgt.length < 1) issues.push('"added" requiere al menos un targetCode.');
      if (src.length > 0) issues.push('"added" no debe tener sourceCodes.');
      break;
    case 'removed':
      if (src.length < 1) issues.push('"removed" requiere al menos un sourceCode.');
      if (tgt.length > 0) issues.push('"removed" no debe tener targetCodes.');
      break;
    case 'unchanged':
    case 'modified':
    case 'renumbered':
      if (src.length !== 1 || tgt.length !== 1) {
        issues.push(`"${t.changeType}" requiere exactamente un source y un target.`);
      }
      break;
    case 'split':
      if (src.length !== 1) issues.push('"split" requiere exactamente un sourceCode.');
      if (tgt.length < 2) issues.push('"split" requiere al menos dos targetCodes.');
      break;
    case 'merged':
      if (tgt.length !== 1) issues.push('"merged" requiere exactamente un targetCode.');
      if (src.length < 2) issues.push('"merged" requiere al menos dos sourceCodes.');
      break;
  }
  if (t.impact !== undefined && !(TRANSITION_IMPACTS as readonly string[]).includes(t.impact)) {
    issues.push(`impact inválido: ${String(t.impact)}.`);
  }
  if (
    t.confidence !== undefined &&
    !(TRANSITION_CONFIDENCE as readonly string[]).includes(t.confidence)
  ) {
    issues.push(`confidence inválido: ${String(t.confidence)}.`);
  }
  return issues;
}

/**
 * Compara dos FrameworkVersions. Aplica primero los mapeos curados (con su
 * metadata/confianza) y luego infiere estructuralmente el resto por `code`.
 * NUNCA inventa correspondencias: lo no mapeado explícitamente se resuelve como
 * unchanged/modified/added/removed según la presencia del `code`.
 */
export function compareFrameworkVersions(input: VersionComparisonInput): FrameworkComparison {
  const srcByCode = new Map(input.source.requirements.map((r) => [r.code, r]));
  const tgtByCode = new Map(input.target.requirements.map((r) => [r.code, r]));
  const issues: ComparisonIssue[] = [];
  const rows: ComparisonRow[] = [];

  const consumedSource = new Set<string>();
  const consumedTarget = new Set<string>();
  const seenSourceInMapping = new Map<string, number>();
  const seenTargetInMapping = new Map<string, number>();

  // --- 1) Mapeos curados explícitos (precedencia) ---
  for (const m of input.mappings ?? []) {
    const semantic = validateRequirementTransition(m);
    if (semantic.length) {
      const kind: ComparisonIssueKind =
        m.changeType === 'split'
          ? 'invalid_split'
          : m.changeType === 'merged'
            ? 'invalid_merged'
            : m.changeType === 'added'
              ? 'invalid_added'
              : m.changeType === 'removed'
                ? 'invalid_removed'
                : 'invalid_pair';
      issues.push({ kind, message: semantic.join(' '), code: null });
      continue;
    }
    const srcCodes = m.sourceCodes ?? [];
    const tgtCodes = m.targetCodes ?? [];
    // Referencias colgantes y duplicados conflictivos.
    let dangling = false;
    for (const c of srcCodes) {
      seenSourceInMapping.set(c, (seenSourceInMapping.get(c) ?? 0) + 1);
      if (!srcByCode.has(c)) {
        issues.push({
          kind: 'dangling_source',
          message: `El mapeo referencia un requisito origen inexistente: ${c}.`,
          code: c,
        });
        dangling = true;
      }
    }
    for (const c of tgtCodes) {
      seenTargetInMapping.set(c, (seenTargetInMapping.get(c) ?? 0) + 1);
      if (!tgtByCode.has(c)) {
        issues.push({
          kind: 'dangling_target',
          message: `El mapeo referencia un requisito destino inexistente: ${c}.`,
          code: c,
        });
        dangling = true;
      }
    }
    if (dangling) continue;

    rows.push({
      changeType: m.changeType,
      sources: srcCodes.map((c) => srcByCode.get(c)!),
      targets: tgtCodes.map((c) => tgtByCode.get(c)!),
      description: m.description ?? null,
      impact: m.impact ?? null,
      recommendedAction: m.recommendedAction ?? null,
      confidence: m.confidence ?? null,
      sourceReference: m.source ?? null,
      origin: 'mapping',
    });
    for (const c of srcCodes) consumedSource.add(c);
    for (const c of tgtCodes) consumedTarget.add(c);
  }

  // Duplicados conflictivos (un code en >1 mapeo).
  for (const [c, n] of seenSourceInMapping) {
    if (n > 1)
      issues.push({
        kind: 'duplicate_source',
        message: `El requisito origen ${c} aparece en ${n} mapeos (conflicto).`,
        code: c,
      });
  }
  for (const [c, n] of seenTargetInMapping) {
    if (n > 1)
      issues.push({
        kind: 'duplicate_target',
        message: `El requisito destino ${c} aparece en ${n} mapeos (conflicto).`,
        code: c,
      });
  }

  // --- 2) Inferencia estructural del resto (por code) ---
  for (const r of input.source.requirements) {
    if (consumedSource.has(r.code)) continue;
    const t = tgtByCode.get(r.code);
    if (!t) {
      rows.push(structuralRow('removed', [r], []));
      consumedSource.add(r.code);
    } else if (!consumedTarget.has(r.code)) {
      const ct: TransitionChangeType = sameContent(r, t) ? 'unchanged' : 'modified';
      rows.push(structuralRow(ct, [r], [t]));
      consumedSource.add(r.code);
      consumedTarget.add(r.code);
    }
  }
  for (const r of input.target.requirements) {
    if (consumedTarget.has(r.code)) continue;
    rows.push(structuralRow('added', [], [r]));
    consumedTarget.add(r.code);
  }

  // --- 3) Resumen y cobertura ---
  const count = (ct: TransitionChangeType) => rows.filter((x) => x.changeType === ct).length;
  // Cobertura: un requisito origen está «mapeado» si corresponde a ≥1 destino
  // (todo salvo removed); un destino está «mapeado» si corresponde a ≥1 origen
  // (todo salvo added). Distingue cobertura de origen vs destino (§17).
  const mappedSourceCodes = new Set<string>();
  const mappedTargetCodes = new Set<string>();
  for (const row of rows) {
    // Un origen está mapeado si corresponde a ≥1 destino (todo salvo "removed").
    if (row.changeType !== 'removed') for (const s of row.sources) mappedSourceCodes.add(s.code);
    // Un destino está mapeado si corresponde a ≥1 origen (todo salvo "added").
    if (row.changeType !== 'added') for (const t of row.targets) mappedTargetCodes.add(t.code);
  }
  const sourceTotal = input.source.requirements.length;
  const targetTotal = input.target.requirements.length;
  const mappedSource = mappedSourceCodes.size;
  const mappedTarget = mappedTargetCodes.size;

  const summary: ComparisonSummary = {
    sourceTotal,
    targetTotal,
    unchanged: count('unchanged'),
    modified: count('modified'),
    added: count('added'),
    removed: count('removed'),
    split: count('split'),
    merged: count('merged'),
    renumbered: count('renumbered'),
    mappedSource,
    mappedTarget,
    unmappedSource: sourceTotal - mappedSource,
    unmappedTarget: targetTotal - mappedTarget,
    sourceCoveragePct: pct(mappedSource, sourceTotal),
    targetCoveragePct: pct(mappedTarget, targetTotal),
  };

  return {
    source: { versionLabel: input.source.versionLabel, requirementCount: sourceTotal },
    target: { versionLabel: input.target.versionLabel, requirementCount: targetTotal },
    rows,
    summary,
    issues,
  };
}

function structuralRow(
  changeType: TransitionChangeType,
  sources: ComparableRequirement[],
  targets: ComparableRequirement[],
): ComparisonRow {
  return {
    changeType,
    sources,
    targets,
    description: null,
    impact: null,
    recommendedAction: null,
    confidence: null,
    sourceReference: null,
    origin: 'structural',
  };
}

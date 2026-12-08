/**
 * AUDIT-008 — Motor PURO de comparación de versiones (§39).
 *
 * Cubre: 1:1 (unchanged/modified), added, removed, split, merged, renumbered,
 * cobertura origen/destino, detección de no mapeados, referencias colgantes,
 * mapeos duplicados/conflictivos y semántica inválida. Además, el escenario
 * completo del fixture de demostración (rev-2015 → rev-2026).
 */
import { describe, expect, it } from 'vitest';
import {
  compareFrameworkVersions,
  validateRequirementTransition,
  type ComparableRequirement,
  type ComparableVersion,
  type RequirementTransition,
} from '@/features/audit-engine';
import {
  DEMO_TRANSITION_V1_PACKAGE,
  DEMO_TRANSITION_V2_PACKAGE,
  TRANSITION_MAPPING_FIXTURES,
} from '@/features/audit-engine';

function req(code: string, title: string, summary = ''): ComparableRequirement {
  return { code, title, sectionCode: code.split('.')[0] ?? null, sectionTitle: null, summary };
}
function ver(label: string, reqs: ComparableRequirement[]): ComparableVersion {
  return { versionLabel: label, requirements: reqs };
}

describe('AUDIT-008 · compareFrameworkVersions (estructural)', () => {
  it('detecta unchanged / modified / added / removed por código', () => {
    const source = ver('v1', [req('1.1', 'A', 's'), req('1.2', 'B', 's'), req('1.3', 'C')]);
    const target = ver('v2', [
      req('1.1', 'A', 's'),
      req('1.2', 'B cambiado', 's'),
      req('1.4', 'D'),
    ]);
    const c = compareFrameworkVersions({ source, target });
    expect(c.summary.unchanged).toBe(1); // 1.1
    expect(c.summary.modified).toBe(1); // 1.2
    expect(c.summary.removed).toBe(1); // 1.3
    expect(c.summary.added).toBe(1); // 1.4
    expect(c.summary.sourceTotal).toBe(3);
    expect(c.summary.targetTotal).toBe(3);
  });

  it('calcula cobertura origen y destino distintas', () => {
    const source = ver('v1', [req('1.1', 'A'), req('1.2', 'B'), req('1.3', 'C')]);
    const target = ver('v2', [req('1.1', 'A'), req('1.4', 'D')]);
    const c = compareFrameworkVersions({ source, target });
    // Origen: 1.1 mapeado, 1.2/1.3 removidos → 1/3.
    expect(c.summary.mappedSource).toBe(1);
    expect(c.summary.unmappedSource).toBe(2);
    expect(c.summary.sourceCoveragePct).toBe(33.3);
    // Destino: 1.1 mapeado, 1.4 agregado → 1/2.
    expect(c.summary.mappedTarget).toBe(1);
    expect(c.summary.unmappedTarget).toBe(1);
    expect(c.summary.targetCoveragePct).toBe(50);
  });
});

describe('AUDIT-008 · mapeos curados', () => {
  it('aplica renumbered explícito y no lo reclasifica estructuralmente', () => {
    const source = ver('v1', [req('7.5', 'Información documentada')]);
    const target = ver('v2', [req('7.4', 'Información documentada')]);
    const mappings: RequirementTransition[] = [
      {
        changeType: 'renumbered',
        sourceCodes: ['7.5'],
        targetCodes: ['7.4'],
        confidence: 'confirmed',
      },
    ];
    const c = compareFrameworkVersions({ source, target, mappings });
    expect(c.summary.renumbered).toBe(1);
    expect(c.summary.added).toBe(0);
    expect(c.summary.removed).toBe(0);
    const row = c.rows.find((r) => r.changeType === 'renumbered')!;
    expect(row.origin).toBe('mapping');
    expect(row.confidence).toBe('confirmed');
  });

  it('aplica split (1→N) y merged (N→1)', () => {
    const splitC = compareFrameworkVersions({
      source: ver('v1', [req('6.1', 'Riesgos y oportunidades')]),
      target: ver('v2', [req('6.1', 'Riesgos'), req('6.2', 'Oportunidades')]),
      mappings: [{ changeType: 'split', sourceCodes: ['6.1'], targetCodes: ['6.1', '6.2'] }],
    });
    expect(splitC.summary.split).toBe(1);
    expect(splitC.summary.added).toBe(0); // 6.2 lo consume el split, no es "added"
    const sp = splitC.rows.find((r) => r.changeType === 'split')!;
    expect(sp.targets.map((t) => t.code)).toEqual(['6.1', '6.2']);

    const mergedC = compareFrameworkVersions({
      source: ver('v1', [req('a', 'A'), req('b', 'B')]),
      target: ver('v2', [req('c', 'C')]),
      mappings: [{ changeType: 'merged', sourceCodes: ['a', 'b'], targetCodes: ['c'] }],
    });
    expect(mergedC.summary.merged).toBe(1);
    expect(mergedC.summary.removed).toBe(0);
    const mg = mergedC.rows.find((r) => r.changeType === 'merged')!;
    expect(mg.sources.map((x) => x.code)).toEqual(['a', 'b']);
  });

  it('reporta referencias colgantes sin crear la fila', () => {
    const c = compareFrameworkVersions({
      source: ver('v1', [req('1.1', 'A')]),
      target: ver('v2', [req('1.1', 'A')]),
      mappings: [{ changeType: 'renumbered', sourceCodes: ['9.9'], targetCodes: ['1.1'] }],
    });
    expect(c.issues.some((i) => i.kind === 'dangling_source' && i.code === '9.9')).toBe(true);
    // Como no se aplicó el mapeo, 1.1 se resuelve estructuralmente como unchanged.
    expect(c.summary.unchanged).toBe(1);
  });

  it('detecta mapeos duplicados/conflictivos sobre el mismo código', () => {
    const c = compareFrameworkVersions({
      source: ver('v1', [req('1.1', 'A'), req('1.2', 'B')]),
      target: ver('v2', [req('1.1', 'A'), req('1.2', 'B')]),
      mappings: [
        { changeType: 'modified', sourceCodes: ['1.1'], targetCodes: ['1.1'] },
        { changeType: 'renumbered', sourceCodes: ['1.1'], targetCodes: ['1.2'] },
      ],
    });
    expect(c.issues.some((i) => i.kind === 'duplicate_source' && i.code === '1.1')).toBe(true);
  });
});

describe('AUDIT-008 · validateRequirementTransition (semántica §19)', () => {
  it('added no admite source; removed no admite target', () => {
    expect(
      validateRequirementTransition({ changeType: 'added', sourceCodes: ['x'], targetCodes: ['y'] })
        .length,
    ).toBeGreaterThan(0);
    expect(
      validateRequirementTransition({
        changeType: 'removed',
        sourceCodes: ['x'],
        targetCodes: ['y'],
      }).length,
    ).toBeGreaterThan(0);
  });
  it('split requiere ≥2 destinos; merged requiere ≥2 orígenes', () => {
    expect(
      validateRequirementTransition({ changeType: 'split', sourceCodes: ['x'], targetCodes: ['y'] })
        .length,
    ).toBeGreaterThan(0);
    expect(
      validateRequirementTransition({
        changeType: 'merged',
        sourceCodes: ['x'],
        targetCodes: ['y'],
      }).length,
    ).toBeGreaterThan(0);
  });
  it('1:1 (modified/unchanged/renumbered) requiere exactamente un source y un target', () => {
    expect(
      validateRequirementTransition({
        changeType: 'modified',
        sourceCodes: ['x'],
        targetCodes: ['y'],
      }),
    ).toEqual([]);
    expect(
      validateRequirementTransition({
        changeType: 'modified',
        sourceCodes: ['x', 'z'],
        targetCodes: ['y'],
      }).length,
    ).toBeGreaterThan(0);
  });
});

describe('AUDIT-008 · escenario completo del fixture de demostración', () => {
  it('reproduce unchanged/modified/split/renumbered/removed/added + cobertura', () => {
    const toComparable = (pkg: typeof DEMO_TRANSITION_V1_PACKAGE): ComparableVersion => ({
      versionLabel: pkg.version.versionLabel ?? '—',
      requirements: pkg.requirements.map((r) => ({
        code: r.code,
        title: r.title,
        sectionCode: r.code.split('.')[0] ?? null,
        sectionTitle: null,
        summary: r.summary ?? null,
        isCritical: r.critical,
      })),
    });
    const mappings = TRANSITION_MAPPING_FIXTURES[0]!.mappings;
    const c = compareFrameworkVersions({
      source: toComparable(DEMO_TRANSITION_V1_PACKAGE),
      target: toComparable(DEMO_TRANSITION_V2_PACKAGE),
      mappings,
    });
    expect(c.issues).toEqual([]);
    expect(c.summary.unchanged).toBe(1); // 4.1 estructural
    expect(c.summary.modified).toBe(1); // 5.1 curado
    expect(c.summary.split).toBe(1); // 6.1 → 6.1 + 6.2
    expect(c.summary.renumbered).toBe(1); // 7.5 → 7.4
    expect(c.summary.removed).toBe(1); // 8.4
    expect(c.summary.added).toBe(1); // 9.4
    // Origen: 5 totales, 8.4 removido sin destino → 4/5 = 80%.
    expect(c.summary.sourceCoveragePct).toBe(80);
    // Destino: 6 totales, 9.4 agregado sin origen → 5/6 = 83.3%.
    expect(c.summary.targetCoveragePct).toBe(83.3);
  });
});

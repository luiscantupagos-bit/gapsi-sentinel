import { describe, expect, it } from 'vitest';
import {
  ScoringConfigReadError,
  canonicalizeFrameworkPackage,
  extractRequirementGuidance,
  hashFrameworkPackage,
  readRequirementGuidance,
  readScoringConfig,
  readSourceMetadata,
  stableStringify,
  validateSourceMetadata,
} from '@/features/audit-engine/persistence';
import { SAMPLE_ISO9001_LIKE_PACKAGE } from '@/features/audit-engine/fixtures';
import type { FrameworkPackage } from '@/features/audit-engine/framework-package';

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

describe('Canonicalización y hash', () => {
  it('stableStringify ordena claves de objeto, no arreglos', () => {
    expect(stableStringify({ b: 1, a: 2 })).toBe('{"a":2,"b":1}');
    expect(stableStringify([3, 1, 2])).toBe('[3,1,2]');
    expect(stableStringify({ a: undefined, b: 1 })).toBe('{"b":1}');
  });

  it('el hash es determinista', () => {
    const h1 = hashFrameworkPackage(SAMPLE_ISO9001_LIKE_PACKAGE);
    const h2 = hashFrameworkPackage(clone(SAMPLE_ISO9001_LIKE_PACKAGE));
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
  });

  it('el hash NO depende del orden incidental ni de logicalId', () => {
    const base = hashFrameworkPackage(SAMPLE_ISO9001_LIKE_PACKAGE);
    const shuffled: FrameworkPackage = {
      ...SAMPLE_ISO9001_LIKE_PACKAGE,
      sections: [...SAMPLE_ISO9001_LIKE_PACKAGE.sections].reverse(),
      requirements: [...SAMPLE_ISO9001_LIKE_PACKAGE.requirements].reverse(),
    };
    expect(hashFrameworkPackage(shuffled)).toBe(base);

    // Cambiar sólo el logicalId (handle de autoría) no cambia el hash.
    const relabeled = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    const secs = relabeled.sections as unknown as Array<{ logicalId: string }>;
    const reqs = relabeled.requirements as unknown as Array<{
      sectionLogicalId: string;
      logicalId: string;
    }>;
    const oldId = secs[0]!.logicalId;
    secs[0]!.logicalId = 'otro-handle';
    for (const r of reqs) if (r.sectionLogicalId === oldId) r.sectionLogicalId = 'otro-handle';
    expect(hashFrameworkPackage(relabeled)).toBe(base);
  });

  it('el hash SÍ cambia si cambia el contenido normativo', () => {
    const base = hashFrameworkPackage(SAMPLE_ISO9001_LIKE_PACKAGE);
    const edited = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    (edited.requirements as unknown as Array<{ title: string }>)[0]!.title = 'Título cambiado';
    expect(hashFrameworkPackage(edited)).not.toBe(base);
  });

  it('canonicaliza usando code (no ids de BD)', () => {
    const canon = canonicalizeFrameworkPackage(SAMPLE_ISO9001_LIKE_PACKAGE) as {
      sections: Array<{ code: string }>;
    };
    expect(canon.sections.map((s) => s.code)).toEqual(['5', '8']);
  });
});

describe('Guía rica — round-trip', () => {
  it('extrae sólo guía (sin code/title) y la relee', () => {
    const req = SAMPLE_ISO9001_LIKE_PACKAGE.requirements[0]!;
    const g = extractRequirementGuidance(req);
    expect(g).not.toBeNull();
    expect(g!.auditGuidance).toBeDefined();
    expect(g!.expectedEvidence).toBeDefined();
    expect(g!.auditQuestions?.length).toBeGreaterThan(0);
    // round-trip vía JSON (como lo haría la BD).
    const back = readRequirementGuidance(JSON.parse(JSON.stringify(g)));
    expect(back.auditGuidance).toBe(g!.auditGuidance);
    expect(back.auditQuestions).toEqual(g!.auditQuestions);
  });

  it('extractRequirementGuidance devuelve null si no hay guía', () => {
    expect(
      extractRequirementGuidance({
        logicalId: 'x',
        sectionLogicalId: 's',
        code: '1',
        title: 't',
        position: 1,
      }),
    ).toBeNull();
  });

  it('readRequirementGuidance ignora tipos inválidos', () => {
    const g = readRequirementGuidance({
      auditGuidance: 123,
      commonGaps: ['a', 2],
      expectedEvidence: 'ok',
    });
    expect(g.auditGuidance).toBeUndefined();
    expect(g.commonGaps).toBeUndefined();
    expect(g.expectedEvidence).toBe('ok');
  });
});

describe('ScoringConfig — lectura', () => {
  it('null NO asume ISO: devuelve no_score explícito', () => {
    const cfg = readScoringConfig(null);
    expect(cfg.method).toBe('no_score');
  });

  it('lee y valida una config correcta', () => {
    const cfg = readScoringConfig(SAMPLE_ISO9001_LIKE_PACKAGE.scoring);
    expect(cfg.method).toBe('weighted_status');
  });

  it('lanza ante una config inválida', () => {
    expect(() =>
      readScoringConfig({
        method: 'weighted_status',
        statuses: { a: { kind: 'scored', fraction: 5 } },
      }),
    ).toThrow(ScoringConfigReadError);
  });
});

describe('SourceMetadata — lista blanca', () => {
  it('acepta campos permitidos', () => {
    expect(validateSourceMetadata({ publisher: 'X', sourceType: 'paraphrase' })).toEqual([]);
    expect(readSourceMetadata({ publisher: 'X', zzz: 'y' })).toEqual({ publisher: 'X' });
  });

  it('rechaza claves desconocidas y valores no-string', () => {
    const issues = validateSourceMetadata({ foo: 'x', publisher: 9 });
    expect(issues.some((i) => i.includes('no permitida'))).toBe(true);
    expect(issues.some((i) => i.includes('debe ser string'))).toBe(true);
  });
});

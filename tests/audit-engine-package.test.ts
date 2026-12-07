import { describe, expect, it } from 'vitest';
import {
  FrameworkPackageError,
  isValidFrameworkPackage,
  parseFrameworkPackage,
  sortPackageContent,
  validateFrameworkPackage,
  type FrameworkPackage,
} from '@/features/audit-engine/framework-package';
import { SAMPLE_ISO9001_LIKE_PACKAGE } from '@/features/audit-engine/fixtures';

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

describe('FrameworkPackage — validación', () => {
  it('acepta el package de muestra', () => {
    expect(validateFrameworkPackage(SAMPLE_ISO9001_LIKE_PACKAGE)).toEqual([]);
    expect(isValidFrameworkPackage(SAMPLE_ISO9001_LIKE_PACKAGE)).toBe(true);
    expect(() => parseFrameworkPackage(SAMPLE_ISO9001_LIKE_PACKAGE)).not.toThrow();
  });

  it('rechaza un package que no es objeto', () => {
    expect(validateFrameworkPackage(null).length).toBeGreaterThan(0);
    expect(validateFrameworkPackage('x').length).toBeGreaterThan(0);
  });

  it('rechaza framework/version faltantes o inválidos', () => {
    const issues = validateFrameworkPackage({ sections: [], requirements: [] });
    expect(issues.some((i) => i.includes('framework'))).toBe(true);
    expect(issues.some((i) => i.includes('version'))).toBe(true);
  });

  it('rechaza version.status inválido', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    (pkg.version as { status: string }).status = 'live';
    expect(validateFrameworkPackage(pkg).some((i) => i.includes('version.status'))).toBe(true);
  });

  it('rechaza logicalId de requisito DUPLICADO', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    const reqs = pkg.requirements as unknown as Array<{ logicalId: string; code: string }>;
    reqs[1]!.logicalId = reqs[0]!.logicalId;
    reqs[1]!.code = 'otro-codigo';
    const issues = validateFrameworkPackage(pkg);
    expect(issues.some((i) => i.includes('requisito.logicalId duplicado'))).toBe(true);
  });

  it('rechaza code de requisito duplicado', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    const reqs = pkg.requirements as unknown as Array<{ logicalId: string; code: string }>;
    reqs[1]!.code = reqs[0]!.code;
    expect(validateFrameworkPackage(pkg).some((i) => i.includes('requisito.code duplicado'))).toBe(
      true,
    );
  });

  it('rechaza requisito que apunta a una sección inexistente', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    (pkg.requirements as unknown as Array<{ sectionLogicalId: string }>)[0]!.sectionLogicalId =
      'no-existe';
    expect(
      validateFrameworkPackage(pkg).some((i) => i.includes('no existe entre las secciones')),
    ).toBe(true);
  });

  it('rechaza pregunta que apunta a un requisito inexistente', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    (pkg.questions as unknown as Array<{ requirementLogicalId: string }>)[0]!.requirementLogicalId =
      'no-existe';
    expect(validateFrameworkPackage(pkg).some((i) => i.includes('requirementLogicalId'))).toBe(
      true,
    );
  });

  it('rechaza single_choice sin opciones', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    (pkg.questions as unknown as Array<{ options: unknown[] }>)[0]!.options = [];
    expect(
      validateFrameworkPackage(pkg).some((i) => i.includes('requiere al menos una opción')),
    ).toBe(true);
  });

  it('rechaza scoreFraction de opción fuera de [0,1]', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    (
      pkg.questions as unknown as Array<{ options: Array<{ scoreFraction: number }> }>
    )[0]!.options[0]!.scoreFraction = 2;
    expect(validateFrameworkPackage(pkg).some((i) => i.includes('scoreFraction'))).toBe(true);
  });

  it('parseFrameworkPackage lanza con la lista de problemas', () => {
    try {
      parseFrameworkPackage({});
      throw new Error('no lanzó');
    } catch (e) {
      expect(e).toBeInstanceOf(FrameworkPackageError);
      expect((e as FrameworkPackageError).issues.length).toBeGreaterThan(0);
    }
  });

  it('exige al menos una sección y un requisito', () => {
    const issues = validateFrameworkPackage({
      framework: { code: 'X', name: 'X' },
      version: { versionLabel: '1', status: 'draft' },
      scoring: { method: 'no_score', statuses: {} },
      sections: [],
      requirements: [],
    });
    expect(issues.some((i) => i.includes('no tiene secciones'))).toBe(true);
    expect(issues.some((i) => i.includes('no tiene requisitos'))).toBe(true);
  });

  it('sortPackageContent ordena por position sin mutar la entrada', () => {
    const pkg = clone(SAMPLE_ISO9001_LIKE_PACKAGE) as FrameworkPackage;
    const shuffled: FrameworkPackage = {
      ...pkg,
      sections: [...pkg.sections].reverse(),
      requirements: [...pkg.requirements].reverse(),
    };
    const sorted = sortPackageContent(shuffled);
    expect(sorted.sections.map((s) => s.position)).toEqual([1, 2]);
    expect(sorted.requirements.map((r) => r.position)).toEqual([1, 2, 3]);
    // No mutación.
    expect(shuffled.sections[0]!.position).toBe(2);
  });
});

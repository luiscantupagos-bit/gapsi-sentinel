/**
 * AUDIT-004 — Framework Package ISO 9001:2015 (validación pura, sin BD).
 *
 * Verifica que el primer package REAL cumple el contrato universal, conserva la
 * profundidad de la fuente funcional (guía, preguntas, evidencia, NC posibles),
 * usa el scoring tipo ISO como configuración del package y es determinista.
 */
import { describe, expect, it } from 'vitest';
import { ISO_9001_2015_PACKAGE, ISO_9001_2015_SOURCE_METADATA } from '@/framework-packages/iso9001';
import {
  extractRequirementGuidance,
  hashFrameworkPackage,
  parseFrameworkPackage,
  validateFrameworkPackage,
  validateScoringConfig,
  validateSourceMetadata,
} from '@/features/audit-engine';

const pkg = ISO_9001_2015_PACKAGE;

describe('AUDIT-004 — ISO 9001:2015 package: contrato', () => {
  it('es un package válido (sin bypass ni casts)', () => {
    expect(validateFrameworkPackage(pkg)).toEqual([]);
    expect(() => parseFrameworkPackage(pkg)).not.toThrow();
  });

  it('metadatos del marco: ISO9001 / ISO 9001 / ISO / calidad', () => {
    expect(pkg.framework.code).toBe('ISO9001');
    expect(pkg.framework.name).toBe('ISO 9001');
    expect(pkg.framework.publisher).toBe('ISO');
    expect(pkg.framework.category).toBe('quality');
  });

  it('versión 2015 publicada, sin effectiveDate inventada', () => {
    expect(pkg.version.versionLabel).toBe('2015');
    expect(pkg.version.status).toBe('published');
    expect(pkg.version.effectiveDate).toBeUndefined();
  });
});

describe('AUDIT-004 — secciones y requisitos', () => {
  it('7 secciones: capítulos 4–10', () => {
    expect(pkg.sections.map((s) => s.code)).toEqual(['4', '5', '6', '7', '8', '9', '10']);
  });

  it('65 requisitos; cada uno pertenece a una sección existente', () => {
    expect(pkg.requirements.length).toBe(65);
    const sectionIds = new Set(pkg.sections.map((s) => s.logicalId));
    for (const r of pkg.requirements) {
      expect(sectionIds.has(r.sectionLogicalId)).toBe(true);
    }
  });

  it('códigos representativos presentes (4.1 … 10.3)', () => {
    const codes = new Set(pkg.requirements.map((r) => r.code));
    for (const c of ['4.1', '5.1.1', '7.1.5.2', '8.3.1', '8.4.1', '8.7.2', '9.2.2', '10.3']) {
      expect(codes.has(c)).toBe(true);
    }
  });

  it('posiciones únicas 1..65 y logicalId/code sin duplicados', () => {
    const positions = pkg.requirements.map((r) => r.position).sort((a, b) => a - b);
    expect(positions).toEqual(Array.from({ length: 65 }, (_, i) => i + 1));
    expect(new Set(pkg.requirements.map((r) => r.logicalId)).size).toBe(65);
    expect(new Set(pkg.requirements.map((r) => r.code)).size).toBe(65);
  });
});

describe('AUDIT-004 — scoring tipo ISO como configuración del package', () => {
  it('weighted_status con Cumple=1 / Parcial=0.5 / No cumple=0 / NA excluido / pendientes', () => {
    expect(validateScoringConfig(pkg.scoring)).toEqual([]);
    expect(pkg.scoring.method).toBe('weighted_status');
    expect(pkg.scoring.statuses.conforme).toEqual({ kind: 'scored', fraction: 1 });
    expect(pkg.scoring.statuses.parcial).toEqual({ kind: 'scored', fraction: 0.5 });
    expect(pkg.scoring.statuses.no_conforme).toEqual({ kind: 'scored', fraction: 0 });
    expect(pkg.scoring.statuses.no_aplica).toEqual({ kind: 'excluded' });
    expect(pkg.scoring.statuses.no_evaluado).toEqual({ kind: 'pending' });
    expect(pkg.scoring.statuses.evidencia_insuficiente).toEqual({ kind: 'pending' });
    expect(pkg.scoring.statuses.verificacion_campo).toEqual({ kind: 'pending' });
  });
});

describe('AUDIT-004 — profundidad conservada y distinciones', () => {
  it('cada requisito tiene paráfrasis propia (summary + requirementText), sin criticidad inventada', () => {
    for (const r of pkg.requirements) {
      expect(typeof r.summary).toBe('string');
      expect(r.summary!.length).toBeGreaterThan(10);
      expect(typeof r.requirementText).toBe('string');
      expect(r.requirementText!.length).toBeGreaterThan(20);
      // La fuente no declara criticidad por requisito → ninguno crítico (no se inventa).
      expect(r.critical ?? false).toBe(false);
    }
  });

  it('la guía rica se conserva y hace round-trip (documentos, preguntas, NC posibles, brechas, indicadores)', () => {
    let withQuestions = 0;
    let withPossibleNc = 0;
    let withGaps = 0;
    let withIndicators = 0;
    for (const r of pkg.requirements) {
      const g = extractRequirementGuidance(r);
      expect(g).not.toBeNull();
      if (r.auditQuestions?.length) withQuestions++;
      if (r.possibleNonconformities?.length) withPossibleNc++;
      if (r.commonGaps?.length) withGaps++;
      if (r.indicators?.length) withIndicators++;
    }
    // La fuente trae guía en los 65 requisitos.
    expect(withQuestions).toBe(65);
    expect(withPossibleNc).toBe(65);
    expect(withGaps).toBe(65);
    expect(withIndicators).toBe(65);
  });

  it('las preguntas de guía NO son preguntas puntuables (no hay TemplateQuestion auto-generada)', () => {
    // auditQuestions es guía textual; el package no promueve esas preguntas a
    // `questions` puntuables (evaluación por requisito, no por pregunta).
    expect(pkg.questions ?? []).toEqual([]);
    expect(pkg.requirements.every((r) => Array.isArray(r.auditQuestions))).toBe(true);
  });

  it('las NOTA SECTORIAL se marcan como sectoriales (no requisito ISO)', () => {
    const withSector = pkg.requirements.filter((r) => r.sectorNotes);
    expect(withSector.length).toBeGreaterThan(0);
    for (const r of withSector) {
      expect(r.sectorNotes!.startsWith('NOTA SECTORIAL')).toBe(true);
    }
  });

  it('8.3 (diseño y desarrollo): regla de aplicabilidad declarada, sin auto-marcar No aplica', () => {
    const d = pkg.requirements.filter((r) => r.code.startsWith('8.3'));
    expect(d.length).toBeGreaterThanOrEqual(6);
    for (const r of d) {
      expect(typeof r.applicabilityRule).toBe('string');
      expect(r.applicabilityRule!.toLowerCase()).toContain('no aplica');
      // No se auto-marca: la aplicabilidad es guía, no un estado precargado.
      expect(r.critical ?? false).toBe(false);
    }
  });
});

describe('AUDIT-004 — determinismo y procedencia', () => {
  it('hash determinista y estable ante clonación JSON', () => {
    const h1 = hashFrameworkPackage(pkg);
    const h2 = hashFrameworkPackage(JSON.parse(JSON.stringify(pkg)));
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
  });

  it('sourceMetadata válida y trazable (ISO, paquete 1.0.0, licencia)', () => {
    expect(validateSourceMetadata(ISO_9001_2015_SOURCE_METADATA)).toEqual([]);
    expect(ISO_9001_2015_SOURCE_METADATA.publisher).toBe('ISO');
    expect(ISO_9001_2015_SOURCE_METADATA.packageVersion).toBe('1.0.0');
    expect(ISO_9001_2015_SOURCE_METADATA.licenseNote).toBeTruthy();
  });
});

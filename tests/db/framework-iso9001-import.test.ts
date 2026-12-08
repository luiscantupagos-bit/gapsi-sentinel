/**
 * AUDIT-004 — Importación del package ISO 9001:2015 como catálogo MAESTRO (DB).
 *
 * Usa el importer de AUDIT-002 sin bypass: hash determinista, idempotencia por
 * etiqueta+hash, conflicto por misma etiqueta con contenido distinto, y
 * persistencia de scoringConfig, sourceMetadata y guía rica. Datos PERSISTEN:
 * los casos de mecánica clonan el package con un código único para no acoplar el
 * estado maestro entre pruebas.
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, newId } from './_helpers';
import { importFrameworkPackage } from '@/server/framework-import';
import { ISO_9001_2015_PACKAGE, ISO_9001_2015_SOURCE_METADATA } from '@/framework-packages/iso9001';
import {
  hashFrameworkPackage,
  readRequirementGuidance,
  readScoringConfig,
  readSourceMetadata,
  type FrameworkPackage,
} from '@/features/audit-engine';

/** Clona el package real con un código único (aísla el estado maestro por prueba). */
function pkgWithCode(code: string): FrameworkPackage {
  return {
    ...ISO_9001_2015_PACKAGE,
    framework: { ...ISO_9001_2015_PACKAGE.framework, code },
  };
}

describe.skipIf(!hasDb)('AUDIT-004 — import maestro', () => {
  it('importa como master: crea framework + versión publicada con 7 secciones y 65 requisitos', async () => {
    const code = `ISO9001-${newId().slice(0, 8)}`;
    const pkg = pkgWithCode(code);
    const res = await importFrameworkPackage(pkg, {
      scope: 'master',
      sourceMetadata: ISO_9001_2015_SOURCE_METADATA,
    });
    expect(res.action).toBe('created');
    expect(res.versionNumber).toBe(1);
    expect(res.contentHash).toBe(hashFrameworkPackage(pkg));

    const version = await db().templateVersion.findFirst({ where: { id: res.versionId } });
    expect(version?.status).toBe('published');
    expect(version?.organizationId).toBeNull(); // master
    expect(version?.versionLabel).toBe('2015');

    const sections = await db().templateSection.count({
      where: { templateVersionId: res.versionId },
    });
    const requirements = await db().templateRequirement.count({
      where: { templateVersionId: res.versionId },
    });
    const questions = await db().templateQuestion.count({
      where: { templateVersionId: res.versionId },
    });
    expect(sections).toBe(7);
    expect(requirements).toBe(65);
    expect(questions).toBe(0); // evaluación por requisito, sin preguntas puntuables
  });

  it('idempotente: reimportar mismo código+contenido reutiliza la versión', async () => {
    const code = `ISO9001-${newId().slice(0, 8)}`;
    const pkg = pkgWithCode(code);
    const first = await importFrameworkPackage(pkg, { scope: 'master' });
    const second = await importFrameworkPackage(pkg, { scope: 'master' });
    expect(first.action).toBe('created');
    expect(second.action).toBe('reused');
    expect(second.versionId).toBe(first.versionId);
    expect(second.contentHash).toBe(first.contentHash);
  });

  it('conflicto: misma etiqueta "2015" con contenido distinto es rechazado (inmutable)', async () => {
    const code = `ISO9001-${newId().slice(0, 8)}`;
    await importFrameworkPackage(pkgWithCode(code), { scope: 'master' });
    const mutated: FrameworkPackage = {
      ...pkgWithCode(code),
      requirements: ISO_9001_2015_PACKAGE.requirements.map((r, i) =>
        i === 0 ? { ...r, title: `${r.title} (alterado)` } : r,
      ),
    };
    await expect(importFrameworkPackage(mutated, { scope: 'master' })).rejects.toThrow(
      /ya existe una versión|inmutable/i,
    );
  });

  it('persiste scoringConfig, sourceMetadata y guía rica round-trip', async () => {
    const code = `ISO9001-${newId().slice(0, 8)}`;
    const res = await importFrameworkPackage(pkgWithCode(code), {
      scope: 'master',
      sourceMetadata: ISO_9001_2015_SOURCE_METADATA,
    });
    const version = await db().templateVersion.findFirst({ where: { id: res.versionId } });

    const scoring = readScoringConfig(version?.scoringConfig ?? null);
    expect(scoring.method).toBe('weighted_status');
    expect(scoring.statuses.parcial).toEqual({ kind: 'scored', fraction: 0.5 });

    const meta = readSourceMetadata(version?.sourceMetadata ?? null);
    expect(meta.publisher).toBe('ISO');
    expect(meta.packageVersion).toBe('1.0.0');

    const req = await db().templateRequirement.findFirst({
      where: { templateVersionId: res.versionId, code: '8.4.1' },
    });
    expect(req?.description).toBeTruthy(); // summary → description
    const guidance = readRequirementGuidance(req?.guidance ?? null);
    expect(guidance.requirementText).toBeTruthy();
    expect((guidance.possibleNonconformities ?? []).length).toBeGreaterThan(0);
    expect((guidance.auditQuestions ?? []).length).toBeGreaterThan(0);
    expect((guidance.documents ?? []).length).toBeGreaterThan(0);
  });

  it('el package REAL (código ISO9001) se importa como master con etiqueta 2015', async () => {
    const res = await importFrameworkPackage(ISO_9001_2015_PACKAGE, {
      scope: 'master',
      sourceMetadata: ISO_9001_2015_SOURCE_METADATA,
    });
    expect(['created', 'reused']).toContain(res.action);
    const framework = await db().assessmentFramework.findFirst({
      where: { id: res.frameworkId },
    });
    expect(framework?.code).toBe('ISO9001');
    expect(framework?.scope).toBe('master');
    const version = await db().templateVersion.findFirst({ where: { id: res.versionId } });
    expect(version?.versionLabel).toBe('2015');
  });
});

/**
 * AUDIT-002 — Persistencia del importer de Framework Packages.
 * Requiere DATABASE_URL + migraciones aplicadas. Patrón sentinela (rollback).
 */
import { describe, expect, it } from 'vitest';
import type { Prisma } from '@prisma/client';
import { db, hasDb, inRollbackTx, newId } from './_helpers';
import { FrameworkImportConflictError, persistFrameworkPackage } from '@/server/framework-import';
import { hashFrameworkPackage } from '@/features/audit-engine/persistence';
import { SAMPLE_ISO9001_LIKE_PACKAGE } from '@/features/audit-engine/fixtures';
import type { FrameworkPackage } from '@/features/audit-engine/framework-package';

function pkgWith(
  overrides: Partial<FrameworkPackage['framework']>,
  code: string,
): FrameworkPackage {
  return {
    ...SAMPLE_ISO9001_LIKE_PACKAGE,
    framework: { ...SAMPLE_ISO9001_LIKE_PACKAGE.framework, code, ...overrides },
  };
}

async function createOrg(tx: Prisma.TransactionClient): Promise<string> {
  const orgId = newId();
  await tx.organization.create({ data: { id: orgId, name: `Org ${orgId.slice(0, 8)}` } });
  return orgId;
}

describe.skipIf(!hasDb)('AUDIT-002 — importer de Framework Packages', () => {
  it('1. importa un package MAESTRO (scope master, org null)', async () => {
    await inRollbackTx(async (tx) => {
      const res = await persistFrameworkPackage(tx, pkgWith({}, `M-${newId().slice(0, 6)}`), {
        scope: 'master',
      });
      expect(res.action).toBe('created');
      const fw = await tx.assessmentFramework.findUniqueOrThrow({ where: { id: res.frameworkId } });
      expect(fw.scope).toBe('master');
      expect(fw.organizationId).toBeNull();
      const ver = await tx.templateVersion.findUniqueOrThrow({ where: { id: res.versionId } });
      expect(ver.status).toBe('published');
      expect(ver.scope).toBe('master');
    });
  });

  it('2. importa un package de ORGANIZACIÓN (scope org)', async () => {
    await inRollbackTx(async (tx) => {
      const orgId = await createOrg(tx);
      const res = await persistFrameworkPackage(tx, pkgWith({}, `O-${newId().slice(0, 6)}`), {
        scope: 'organization',
        organizationId: orgId,
      });
      const fw = await tx.assessmentFramework.findUniqueOrThrow({ where: { id: res.frameworkId } });
      expect(fw.scope).toBe('organization');
      expect(fw.organizationId).toBe(orgId);
    });
  });

  it('3-7. persiste secciones, requisitos, guía, preguntas y opciones', async () => {
    await inRollbackTx(async (tx) => {
      const res = await persistFrameworkPackage(tx, pkgWith({}, `C-${newId().slice(0, 6)}`), {
        scope: 'master',
      });
      const sections = await tx.templateSection.findMany({
        where: { templateVersionId: res.versionId },
      });
      const requirements = await tx.templateRequirement.findMany({
        where: { templateVersionId: res.versionId },
      });
      const questions = await tx.templateQuestion.findMany({
        where: { templateVersionId: res.versionId },
      });
      const options = await tx.templateAnswerOption.findMany({
        where: { templateVersionId: res.versionId },
      });
      expect(sections).toHaveLength(2);
      expect(requirements).toHaveLength(3);
      expect(questions).toHaveLength(1);
      expect(options).toHaveLength(3);
      // 5. guidance round-trip
      const r51 = requirements.find((r) => r.code === '5.1')!;
      expect(r51.guidance).toBeTruthy();
      const guidance = r51.guidance as Record<string, unknown>;
      expect(guidance.auditGuidance).toBeDefined();
      expect(Array.isArray(guidance.auditQuestions)).toBe(true);
    });
  });

  it('8. scoringConfig round-trip', async () => {
    await inRollbackTx(async (tx) => {
      const res = await persistFrameworkPackage(tx, pkgWith({}, `S-${newId().slice(0, 6)}`), {
        scope: 'master',
      });
      const ver = await tx.templateVersion.findUniqueOrThrow({ where: { id: res.versionId } });
      const cfg = ver.scoringConfig as Record<string, unknown>;
      expect(cfg.method).toBe('weighted_status');
      expect((cfg.statuses as Record<string, unknown>).conforme).toBeDefined();
    });
  });

  it('9-11. versionLabel, effectiveDate y sourceMetadata round-trip', async () => {
    await inRollbackTx(async (tx) => {
      const res = await persistFrameworkPackage(tx, pkgWith({}, `V-${newId().slice(0, 6)}`), {
        scope: 'master',
        sourceMetadata: { publisher: 'Muestra interna', sourceType: 'paraphrase' },
      });
      const ver = await tx.templateVersion.findUniqueOrThrow({ where: { id: res.versionId } });
      expect(ver.versionLabel).toBe('muestra-2015');
      expect(ver.effectiveDate?.toISOString().slice(0, 10)).toBe('2015-09-15');
      const meta = ver.sourceMetadata as Record<string, unknown>;
      expect(meta.publisher).toBe('Muestra interna');
      expect(meta.sourceType).toBe('paraphrase');
    });
  });

  it('12. contentHash determinista y persistido', async () => {
    await inRollbackTx(async (tx) => {
      const pkg = pkgWith({}, `H-${newId().slice(0, 6)}`);
      const res = await persistFrameworkPackage(tx, pkg, { scope: 'master' });
      const ver = await tx.templateVersion.findUniqueOrThrow({ where: { id: res.versionId } });
      expect(ver.contentHash).toBe(hashFrameworkPackage(pkg));
      expect(res.contentHash).toBe(hashFrameworkPackage(pkg));
    });
  });

  it('13. ordena por position', async () => {
    await inRollbackTx(async (tx) => {
      const res = await persistFrameworkPackage(tx, pkgWith({}, `ORD-${newId().slice(0, 6)}`), {
        scope: 'master',
      });
      const sections = await tx.templateSection.findMany({
        where: { templateVersionId: res.versionId },
        orderBy: { position: 'asc' },
      });
      expect(sections.map((s) => s.position)).toEqual([1, 2]);
      expect(sections.map((s) => s.code)).toEqual(['5', '8']);
    });
  });

  it('14. versión publicada: contenido inmutable (trigger)', async () => {
    await expect(
      db().$transaction(async (tx) => {
        const res = await persistFrameworkPackage(tx, pkgWith({}, `IMM-${newId().slice(0, 6)}`), {
          scope: 'master',
        });
        // Insertar contenido sobre una versión ya publicada debe fallar.
        await tx.templateSection.create({
          data: {
            id: newId(),
            templateVersionId: res.versionId,
            code: 'X',
            title: 'X',
            position: 99,
          },
        });
      }),
    ).rejects.toThrow();
  });

  it('15. versión archivada: inmutable (trigger)', async () => {
    await expect(
      db().$transaction(async (tx) => {
        const res = await persistFrameworkPackage(tx, pkgWith({}, `ARC-${newId().slice(0, 6)}`), {
          scope: 'master',
        });
        await tx.templateVersion.update({
          where: { id: res.versionId },
          data: { status: 'archived' },
        });
        // Cualquier UPDATE posterior sobre archivada falla.
        await tx.templateVersion.update({
          where: { id: res.versionId },
          data: { versionLabel: 'otro' },
        });
      }),
    ).rejects.toThrow();
  });

  it('16. draft: contenido editable antes de publicar', async () => {
    await inRollbackTx(async (tx) => {
      const fwId = newId();
      const verId = newId();
      await tx.assessmentFramework.create({
        data: {
          id: fwId,
          scope: 'master',
          organizationId: null,
          code: `D-${newId().slice(0, 6)}`,
          name: 'D',
        },
      });
      await tx.templateVersion.create({
        data: {
          id: verId,
          scope: 'master',
          organizationId: null,
          frameworkId: fwId,
          versionNumber: 1,
          status: 'draft',
        },
      });
      // Insertar en draft NO debe fallar.
      await tx.templateSection.create({
        data: { id: newId(), templateVersionId: verId, code: 'S', title: 'S', position: 1 },
      });
      const count = await tx.templateSection.count({ where: { templateVersionId: verId } });
      expect(count).toBe(1);
    });
  });

  it('21. versionLabel duplicada con contenido distinto → conflicto; idéntica → idempotente', async () => {
    await inRollbackTx(async (tx) => {
      const code = `DUP-${newId().slice(0, 6)}`;
      const pkg = pkgWith({}, code);
      const first = await persistFrameworkPackage(tx, pkg, { scope: 'master' });
      expect(first.action).toBe('created');

      // Idéntico → idempotente (reusa, no muta).
      const again = await persistFrameworkPackage(tx, pkg, { scope: 'master' });
      expect(again.action).toBe('reused');
      expect(again.versionId).toBe(first.versionId);

      // Misma etiqueta, contenido distinto → conflicto.
      const edited = JSON.parse(JSON.stringify(pkg)) as FrameworkPackage;
      (edited.requirements as unknown as Array<{ title: string }>)[0]!.title = 'Cambiado';
      await expect(persistFrameworkPackage(tx, edited, { scope: 'master' })).rejects.toBeInstanceOf(
        FrameworkImportConflictError,
      );
    });
  });

  it('20. import conflictivo no deja versión parcial', async () => {
    await inRollbackTx(async (tx) => {
      const code = `ROLL-${newId().slice(0, 6)}`;
      const pkg = pkgWith({}, code);
      const first = await persistFrameworkPackage(tx, pkg, { scope: 'master' });
      const edited = JSON.parse(JSON.stringify(pkg)) as FrameworkPackage;
      (edited.requirements as unknown as Array<{ title: string }>)[0]!.title = 'Cambiado';
      await expect(persistFrameworkPackage(tx, edited, { scope: 'master' })).rejects.toThrow();
      const versions = await tx.templateVersion.findMany({
        where: { frameworkId: first.frameworkId },
      });
      expect(versions).toHaveLength(1);
    });
  });

  it('22. los diagnósticos y columnas antiguas siguen intactos (nuevos campos null)', async () => {
    await inRollbackTx(async (tx) => {
      const orgId = await createOrg(tx);
      const fwId = newId();
      const verId = newId();
      await tx.assessmentFramework.create({
        data: { id: fwId, scope: 'organization', organizationId: orgId, code: 'LEG', name: 'LEG' },
      });
      await tx.templateVersion.create({
        data: {
          id: verId,
          scope: 'organization',
          organizationId: orgId,
          frameworkId: fwId,
          versionNumber: 1,
          status: 'draft',
        },
      });
      // Versión antigua sin metadata nueva: los campos nuevos son null.
      const ver = await tx.templateVersion.findUniqueOrThrow({ where: { id: verId } });
      expect(ver.versionLabel).toBeNull();
      expect(ver.effectiveDate).toBeNull();
      expect(ver.scoringConfig).toBeNull();
      expect(ver.sourceMetadata).toBeNull();
    });
  });
});

describe.skipIf(!hasDb)('AUDIT-002 — tenancy / RLS', () => {
  it('17-18. aislamiento por organización + visibilidad de maestro (gapsi_app)', async () => {
    await inRollbackTx(async (tx) => {
      const orgA = await createOrg(tx);
      const orgB = await createOrg(tx);
      // Master visible a todos.
      const master = await persistFrameworkPackage(tx, pkgWith({}, `MAS-${newId().slice(0, 6)}`), {
        scope: 'master',
      });
      const resA = await persistFrameworkPackage(tx, pkgWith({}, `A-${newId().slice(0, 6)}`), {
        scope: 'organization',
        organizationId: orgA,
      });
      const resB = await persistFrameworkPackage(tx, pkgWith({}, `B-${newId().slice(0, 6)}`), {
        scope: 'organization',
        organizationId: orgB,
      });

      await tx.$executeRawUnsafe('SET LOCAL ROLE gapsi_app');
      await tx.$executeRaw`SELECT set_config('app.current_org', ${orgA}, true)`;
      const visible = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM template_versions`;
      const ids = new Set(visible.map((v) => v.id));
      expect(ids.has(resA.versionId)).toBe(true); // propia
      expect(ids.has(master.versionId)).toBe(true); // maestra
      expect(ids.has(resB.versionId)).toBe(false); // de otra org: oculta
    });
  });

  it('19. no permite import cross-tenant (WITH CHECK)', async () => {
    await expect(
      db().$transaction(async (tx) => {
        const orgA = await createOrg(tx);
        const orgB = await createOrg(tx);
        await tx.$executeRawUnsafe('SET LOCAL ROLE gapsi_app');
        await tx.$executeRaw`SELECT set_config('app.current_org', ${orgB}, true)`;
        // Contexto orgB pero intenta persistir para orgA → RLS lo rechaza.
        await persistFrameworkPackage(tx, pkgWith({}, `XT-${newId().slice(0, 6)}`), {
          scope: 'organization',
          organizationId: orgA,
        });
      }),
    ).rejects.toThrow();
  });
});

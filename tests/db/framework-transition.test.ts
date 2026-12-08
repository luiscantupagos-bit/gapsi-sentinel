/**
 * AUDIT-008 — Lectura de transición entre versiones (DB, §40).
 *
 * Cubre: par exacto origen/destino (publicado), mapeos curados del fixture,
 * comportamiento master y copia org, par inválido (misma versión / otro marco),
 * aislamiento por organización (otra org → 404) e INTEGRIDAD HISTÓRICA (comparar
 * NO muta auditorías ni diagnósticos históricos).
 *
 * GOTCHA: validar con `vitest run tests/db --no-file-parallelism` y DATABASE_URL en
 * localhost/IPv6 (el contenedor sólo responde en localhost/IPv6, no en el proxy IPv4).
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, newId } from './_helpers';
import {
  createAudit,
  generateChecklist,
  getExecutionData,
  setChecklistResult,
} from '@/server/audits';
import {
  FrameworkTransitionNotFoundError,
  InvalidVersionPairError,
  getFrameworkTransition,
  listFrameworkVersions,
} from '@/server/framework-transition';
import { importFrameworkPackage } from '@/server/framework-import';
import { DEMO_TRANSITION_V1_PACKAGE, DEMO_TRANSITION_V2_PACKAGE } from '@/features/audit-engine';

async function makeOrg(): Promise<{ orgId: string; userId: string; siteId: string }> {
  const orgId = newId();
  const userId = newId();
  const siteId = newId();
  await db().organization.create({ data: { id: orgId, name: `Org ${orgId.slice(0, 8)}` } });
  await db().user.create({ data: { id: userId, email: `u-${userId}@example.test` } });
  await db().membership.create({ data: { organizationId: orgId, userId, role: 'owner' } });
  await db().site.create({ data: { id: siteId, organizationId: orgId, name: 'Sitio' } });
  return { orgId, userId, siteId };
}

async function importOrgPair(orgId: string, userId: string) {
  const v1 = await importFrameworkPackage(DEMO_TRANSITION_V1_PACKAGE, {
    scope: 'organization',
    organizationId: orgId,
    createdBy: userId,
  });
  const v2 = await importFrameworkPackage(DEMO_TRANSITION_V2_PACKAGE, {
    scope: 'organization',
    organizationId: orgId,
    createdBy: userId,
  });
  const fw = await db().templateVersion.findFirst({
    where: { id: v1.versionId },
    select: { frameworkId: true },
  });
  return { frameworkId: fw!.frameworkId, v1: v1.versionId, v2: v2.versionId };
}

describe.skipIf(!hasDb)('AUDIT-008 · comparación de versiones', () => {
  it('compara el par exacto con los mapeos curados del fixture', async () => {
    const { orgId, userId } = await makeOrg();
    const { frameworkId, v1, v2 } = await importOrgPair(orgId, userId);

    const t = await getFrameworkTransition(orgId, frameworkId, v1, v2);
    expect(t.source.versionLabel).toBe('rev-2015');
    expect(t.target.versionLabel).toBe('rev-2026');
    expect(t.hasCuratedMappings).toBe(true);
    const s = t.comparison.summary;
    expect(s.sourceTotal).toBe(5);
    expect(s.targetTotal).toBe(6);
    expect(s.unchanged).toBe(1);
    expect(s.modified).toBe(1);
    expect(s.split).toBe(1);
    expect(s.renumbered).toBe(1);
    expect(s.removed).toBe(1);
    expect(s.added).toBe(1);
    expect(s.sourceCoveragePct).toBe(80);
    expect(s.targetCoveragePct).toBe(83.3);
    expect(t.comparison.issues).toEqual([]);
  });

  it('lista las versiones comparables con su conteo de requisitos', async () => {
    const { orgId, userId } = await makeOrg();
    const { frameworkId } = await importOrgPair(orgId, userId);
    const data = await listFrameworkVersions(orgId, frameworkId);
    const labels = data.versions.map((v) => v.versionLabel).sort();
    expect(labels).toEqual(['rev-2015', 'rev-2026']);
    const byLabel = new Map(data.versions.map((v) => [v.versionLabel, v.requirementCount]));
    expect(byLabel.get('rev-2015')).toBe(5);
    expect(byLabel.get('rev-2026')).toBe(6);
  });

  it('rechaza pares inválidos: misma versión y versión de otro marco', async () => {
    const { orgId, userId } = await makeOrg();
    const { frameworkId, v1, v2 } = await importOrgPair(orgId, userId);
    await expect(getFrameworkTransition(orgId, frameworkId, v1, v1)).rejects.toBeInstanceOf(
      InvalidVersionPairError,
    );
    // Versión de otro marco (otra org/pareja) → no pertenece a frameworkId → 404.
    const other = await makeOrg();
    const otherPair = await importOrgPair(other.orgId, other.userId);
    await expect(
      getFrameworkTransition(orgId, frameworkId, v1, otherPair.v2),
    ).rejects.toBeInstanceOf(FrameworkTransitionNotFoundError);
    expect(v2).toBeTruthy();
  });

  it('otra organización no puede comparar un marco privado ajeno (→ 404)', async () => {
    const a = await makeOrg();
    const pair = await importOrgPair(a.orgId, a.userId);
    const b = await makeOrg();
    await expect(
      getFrameworkTransition(b.orgId, pair.frameworkId, pair.v1, pair.v2),
    ).rejects.toBeInstanceOf(FrameworkTransitionNotFoundError);
  });

  it('comparar NO muta una auditoría histórica ligada a la versión origen', async () => {
    const { orgId, userId } = await makeOrg();
    const { frameworkId, v1, v2 } = await importOrgPair(orgId, userId);
    const auditId = await createAudit(orgId, userId, {
      title: 'Auditoría ligada a rev-2015',
      auditType: 'internal',
      leadAuditorUserId: userId,
    });
    await generateChecklist(orgId, userId, auditId, { templateVersionId: v1 });
    const rows = (await getExecutionData(orgId, auditId)).rows;
    await setChecklistResult(orgId, userId, rows[0]!.checklistItemId!, { result: 'conforme' });

    const before = await db().auditRequirementSnapshot.findMany({
      where: { auditId, organizationId: orgId },
      select: { id: true, requirementCode: true, requirementTitle: true, templateVersionId: true },
      orderBy: { sequence: 'asc' },
    });
    const beforeResult = await db().auditChecklistItem.findFirst({
      where: { id: rows[0]!.checklistItemId! },
      select: { result: true },
    });

    await getFrameworkTransition(orgId, frameworkId, v1, v2);

    const after = await db().auditRequirementSnapshot.findMany({
      where: { auditId, organizationId: orgId },
      select: { id: true, requirementCode: true, requirementTitle: true, templateVersionId: true },
      orderBy: { sequence: 'asc' },
    });
    const afterResult = await db().auditChecklistItem.findFirst({
      where: { id: rows[0]!.checklistItemId! },
      select: { result: true },
    });
    expect(after).toEqual(before);
    expect(after.every((s) => s.templateVersionId === v1)).toBe(true);
    expect(afterResult?.result).toBe(beforeResult?.result);
  });

  it('comparar NO muta un diagnóstico histórico ligado a la versión origen', async () => {
    const { orgId, userId, siteId } = await makeOrg();
    const { frameworkId, v1, v2 } = await importOrgPair(orgId, userId);
    const diagId = newId();
    await db().diagnostic.create({
      data: {
        id: diagId,
        organizationId: orgId,
        siteId,
        templateVersionId: v1,
        name: 'Diagnóstico rev-2015',
        responsibleUserId: userId,
        createdBy: userId,
      },
    });
    const before = await db().diagnostic.findFirst({
      where: { id: diagId },
      select: { templateVersionId: true, name: true },
    });
    const reqCountBefore = await db().templateRequirement.count({
      where: { templateVersionId: v1 },
    });

    await getFrameworkTransition(orgId, frameworkId, v1, v2);

    const after = await db().diagnostic.findFirst({
      where: { id: diagId },
      select: { templateVersionId: true, name: true },
    });
    const reqCountAfter = await db().templateRequirement.count({
      where: { templateVersionId: v1 },
    });
    expect(after).toEqual(before);
    expect(after?.templateVersionId).toBe(v1);
    expect(reqCountAfter).toBe(reqCountBefore);
  });
});

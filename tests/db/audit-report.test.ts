/**
 * AUDIT-007 — Builder del INFORME FORMAL de auditoría (DB).
 *
 * Cubre (§29): lee la auditoría EXACTA desde sus snapshots + versión ligada;
 * aislamiento por organización (otra org → AuditWorkspaceNotFoundError, que la
 * ruta convierte en 404); secciones en orden del FrameworkVersion; con puntuación
 * (cumplimiento real); hallazgos y CAPA relacionadas resueltos; CAPA abierta con
 * auditoría cerrada (sin marca de agua + nota de continuidad); e INTEGRIDAD
 * HISTÓRICA: publicar una versión posterior del catálogo NO cambia el informe.
 *
 * Reutiliza la infraestructura de la suite de auditorías. GOTCHA: validar con
 * `vitest run tests/db --no-file-parallelism` y DATABASE_URL en localhost/IPv6
 * (el contenedor sólo responde en localhost/IPv6, no en el proxy IPv4).
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, newId, seedOrgWithPublishedTemplate } from './_helpers';
import {
  createAudit,
  generateChecklist,
  getExecutionData,
  setChecklistResult,
} from '@/server/audits';
import { createFinding, convertFindingToCapa } from '@/server/audit-findings';
import { buildAuditFormalReport } from '@/server/audit-report';
import { AuditWorkspaceNotFoundError } from '@/server/audit-workspace';
import { importFrameworkPackage } from '@/server/framework-import';
import { SAMPLE_ISO9001_LIKE_PACKAGE, type FrameworkPackage } from '@/features/audit-engine';

function pkgWithCode(code: string): FrameworkPackage {
  return {
    ...SAMPLE_ISO9001_LIKE_PACKAGE,
    framework: { ...SAMPLE_ISO9001_LIKE_PACKAGE.framework, code },
  };
}

async function importVersion(orgId: string, userId: string): Promise<string> {
  const res = await importFrameworkPackage(pkgWithCode(`F7-${newId().slice(0, 8)}`), {
    scope: 'organization',
    organizationId: orgId,
    createdBy: userId,
  });
  return res.versionId;
}

async function makeAudit(orgId: string, userId: string, versionId: string) {
  const auditId = await createAudit(orgId, userId, {
    title: 'Auditoría AUDIT-007',
    auditType: 'internal',
    scope: 'Planta',
    criteria: 'Criterios',
    leadAuditorUserId: userId,
  });
  await generateChecklist(orgId, userId, auditId, { templateVersionId: versionId });
  const exec = await getExecutionData(orgId, auditId);
  return { auditId, rows: exec.rows };
}

describe.skipIf(!hasDb)('AUDIT-007 · builder de informe formal', () => {
  it('lee la auditoría exacta: folio, secciones en orden y cumplimiento real', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    for (const r of rows) {
      await setChecklistResult(fx.orgId, fx.userId, r.checklistItemId!, { result: 'conforme' });
    }
    const report = await buildAuditFormalReport(fx.orgId, fx.userId, auditId);

    expect(report.audit.title).toBe('Auditoría AUDIT-007');
    expect(report.audit.folio).toMatch(/^AUD/);
    // Secciones en el orden del FrameworkVersion (5 Liderazgo → 8 Operación).
    expect(report.sections.map((s) => s.code)).toEqual(['5', '8']);
    // Con scoring tipo ISO: hay cumplimiento (todo conforme → 100 %).
    expect(report.summary.hasCompliance).toBe(true);
    expect(report.summary.compliancePct).toBe(100);
    expect(report.summary.evaluated).toBe(rows.length);
    expect(report.summary.pending).toBe(0);
    // Los títulos de requisito provienen del snapshot (no del catálogo «actual»).
    const snapTitles = rows.map((r) => r.requirementTitle).sort();
    expect(report.requirements.map((r) => r.title).sort()).toEqual(snapTitles);
  });

  it('otra organización no puede construir el informe (aislamiento → 404)', async () => {
    const a = await seedOrgWithPublishedTemplate(db());
    const b = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(a.orgId, a.userId);
    const { auditId } = await makeAudit(a.orgId, a.userId, versionId);
    await expect(buildAuditFormalReport(b.orgId, b.userId, auditId)).rejects.toBeInstanceOf(
      AuditWorkspaceNotFoundError,
    );
  });

  it('resuelve hallazgos y CAPA relacionadas (folio, estado, responsable)', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const r0 = rows[0]!;
    await setChecklistResult(fx.orgId, fx.userId, r0.checklistItemId!, { result: 'no_conforme' });
    const findingId = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: r0.snapshotId,
      title: 'NC de proveedor',
      classification: 'major_nc',
      objectiveEvidence: 'Expediente incompleto',
    });
    const capaId = await convertFindingToCapa(fx.orgId, fx.userId, findingId);
    const capaFolio = (await db().capa.findFirst({ where: { id: capaId } }))!.folio;

    const report = await buildAuditFormalReport(fx.orgId, fx.userId, auditId);
    const finding = report.findings.find((f) => f.requirementCode === r0.requirementCode);
    expect(finding).toBeTruthy();
    expect(finding!.capaFolio).toBe(capaFolio);
    const capa = report.capas.find((c) => c.capaFolio === capaFolio);
    expect(capa).toBeTruthy();
    expect(capa!.findingFolio).toBe(finding!.folio);
    expect(capa!.inconsistent).toBe(false);
    // Sin advertencias de integridad cuando la relación es consistente.
    expect(report.integrityWarnings).toEqual([]);
  });

  it('auditoría cerrada con CAPA abierta: sin marca de agua pero con nota de continuidad', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const r0 = rows[0]!;
    await setChecklistResult(fx.orgId, fx.userId, r0.checklistItemId!, { result: 'no_conforme' });
    const findingId = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: r0.snapshotId,
      title: 'NC abierta',
      classification: 'major_nc',
    });
    await convertFindingToCapa(fx.orgId, fx.userId, findingId);
    // Simula auditoría cerrada (estado terminal) con la CAPA aún abierta.
    await db().audit.update({ where: { id: auditId }, data: { status: 'completed' } });

    const report = await buildAuditFormalReport(fx.orgId, fx.userId, auditId);
    expect(report.watermark).toBeNull();
    expect(report.openItemsNote).toBe(true);
  });

  it('auditoría en curso: marca de agua de borrador', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId } = await makeAudit(fx.orgId, fx.userId, versionId);
    await db().audit.update({ where: { id: auditId }, data: { status: 'in_progress' } });
    const report = await buildAuditFormalReport(fx.orgId, fx.userId, auditId);
    expect(report.watermark).toBe('draft');
  });

  it('INTEGRIDAD HISTÓRICA: publicar una versión posterior no altera el informe', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const code = `F7H-${newId().slice(0, 8)}`;
    const v1 = await importFrameworkPackage(pkgWithCode(code), {
      scope: 'organization',
      organizationId: fx.orgId,
      createdBy: fx.userId,
    });
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, v1.versionId);
    for (const r of rows) {
      await setChecklistResult(fx.orgId, fx.userId, r.checklistItemId!, { result: 'conforme' });
    }
    const before = await buildAuditFormalReport(fx.orgId, fx.userId, auditId);

    // Publica una versión POSTERIOR del MISMO marco con títulos distintos.
    const base = pkgWithCode(code);
    const v2pkg: FrameworkPackage = {
      ...base,
      version: { ...base.version, versionLabel: 'muestra-2015-b' },
      requirements: base.requirements.map((r) => ({ ...r, title: `${r.title} (revisado)` })),
    };
    await importFrameworkPackage(v2pkg, {
      scope: 'organization',
      organizationId: fx.orgId,
      createdBy: fx.userId,
    });

    const after = await buildAuditFormalReport(fx.orgId, fx.userId, auditId);
    // El informe sigue ligado a la versión v1: títulos y orden intactos.
    expect(after.requirements.map((r) => r.title)).toEqual(before.requirements.map((r) => r.title));
    expect(after.sections.map((s) => s.code)).toEqual(before.sections.map((s) => s.code));
    expect(after.requirements.some((r) => r.title.includes('(revisado)'))).toBe(false);
  });
});

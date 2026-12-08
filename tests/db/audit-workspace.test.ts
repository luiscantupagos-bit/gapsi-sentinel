/**
 * AUDIT-005 — Pruebas de integración del loader compuesto getAuditWorkspace (DB).
 *
 * Verifica que el workspace se arma desde el dominio (AUDIT-001..004) sin N+1:
 * navegación por secciones desde los snapshots (§6/§44), progreso≠cumplimiento del
 * motor (§4), guía rica leída de la versión EXACTA ligada e inmutable (integridad
 * histórica §47), composición de hallazgos/evidencia/pendientes/última evaluación,
 * transiciones válidas (§30) y AISLAMIENTO por organización (§46).
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, newId, seedOrgWithPublishedTemplate } from './_helpers';
import {
  addEvidence,
  createAudit,
  generateChecklist,
  getExecutionData,
  setChecklistResult,
} from '@/server/audits';
import { createFinding } from '@/server/audit-findings';
import { importFrameworkPackage } from '@/server/framework-import';
import { ISO_9001_2015_PACKAGE, ISO_9001_2015_SOURCE_METADATA } from '@/framework-packages/iso9001';
import { AuditWorkspaceNotFoundError, getAuditWorkspace } from '@/server/audit-workspace';

async function importIsoMaster(userId: string): Promise<string> {
  const res = await importFrameworkPackage(ISO_9001_2015_PACKAGE, {
    scope: 'master',
    createdBy: userId,
    sourceMetadata: ISO_9001_2015_SOURCE_METADATA,
  });
  return res.versionId;
}

describe.skipIf(!hasDb)('AUDIT-005 — getAuditWorkspace', () => {
  it('compone encabezado, navegación, guía histórica, hallazgos/evidencia y aísla por organización', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importIsoMaster(fx.userId);

    const auditId = await createAudit(fx.orgId, fx.userId, {
      title: 'Auditoría ISO 9001 — workspace',
      auditType: 'internal',
      scope: 'Planta',
      criteria: 'ISO 9001:2015',
      leadAuditorUserId: fx.userId,
    });
    await generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: versionId });

    // --- Carga inicial ---
    const ws = await getAuditWorkspace(fx.orgId, fx.userId, auditId);

    expect(ws.framework.code).toBe('ISO9001');
    expect(ws.framework.versionLabel).toBe('2015');
    expect(ws.framework.templateVersionId).toBe(versionId);
    expect(ws.prepared).toBe(true);
    expect(ws.totals.requirements).toBe(65);
    expect(ws.totals.pending).toBe(65);

    // Navegación por secciones desde los snapshots (NO hardcode): capítulos 4..10.
    expect(ws.sections.map((s) => s.code)).toEqual(['4', '5', '6', '7', '8', '9', '10']);
    for (const s of ws.sections) expect(s.requirements.length).toBeGreaterThan(0);

    // Progreso ≠ cumplimiento, del motor. Sin base puntuable todavía (§4.2): no se
    // inventa cumplimiento aunque el método sí puntúe.
    expect(ws.score?.method).toBe('weighted_status');
    expect(ws.score?.overall.progressPct).toBe(0);
    expect(ws.hasCompliance).toBe(false);
    expect(ws.score?.overall.compliancePct).toBeNull();

    // Transiciones válidas desde 'draft' (§30): planned + cancelled.
    expect(ws.availableTransitions.map((t) => t.to).sort()).toEqual(['cancelled', 'planned']);

    // Integridad histórica (§47): el resumen viene del snapshot y la GUÍA RICA de
    // la versión EXACTA ligada (inmutable). 4.1 debe traer guía (no vacía).
    const req41 = ws.sections
      .flatMap((s) => s.requirements)
      .find((r) => r.requirementCode === '4.1');
    expect(req41).toBeTruthy();
    expect(req41!.summary && req41!.summary.length).toBeGreaterThan(0);
    expect(Object.keys(req41!.guidance).length).toBeGreaterThan(0);
    expect(req41!.guidance.auditGuidance ?? req41!.guidance.requirementText).toBeTruthy();

    // Alguna sección alimentaria con NOTA SECTORIAL preservada en la guía.
    const anySector = ws.sections
      .flatMap((s) => s.requirements)
      .some((r) => typeof r.guidance.sectorNotes === 'string' && r.guidance.sectorNotes.length > 0);
    expect(anySector).toBe(true);

    // --- Evaluación + evidencia + hallazgo ---
    const { rows } = await getExecutionData(fx.orgId, auditId);
    const item41 = rows.find((r) => r.requirementCode === '4.1')!.checklistItemId!;
    const row43 = rows.find((r) => r.requirementCode === '4.3')!;
    await setChecklistResult(fx.orgId, fx.userId, item41, { result: 'conforme' });
    await setChecklistResult(fx.orgId, fx.userId, row43.checklistItemId!, {
      result: 'no_conforme',
    });
    await addEvidence(fx.orgId, fx.userId, auditId, {
      evidenceType: 'document',
      description: 'Contexto de la organización documentado.',
      checklistItemId: item41,
    });
    await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: row43.snapshotId,
      title: 'Alcance sin documentar',
      classification: 'minor_nc',
      severity: 'medium',
    });

    const ws2 = await getAuditWorkspace(fx.orgId, fx.userId, auditId);
    expect(ws2.totals.pending).toBe(63);
    expect(ws2.totals.openFindings).toBe(1);
    expect(ws2.totals.evidence).toBe(1);

    // Ya hay base puntuable: cumplimiento real (1 conforme + 1 no conforme) = 50%.
    expect(ws2.hasCompliance).toBe(true);
    expect(ws2.score?.overall.compliancePct).toBe(50);

    const r41b = ws2.sections
      .flatMap((s) => s.requirements)
      .find((r) => r.requirementCode === '4.1')!;
    expect(r41b.result).toBe('conforme');
    expect(r41b.evidenceCount).toBe(1);
    expect(r41b.lastEvaluatedAt).toBeTruthy();
    expect(r41b.lastEvaluatedBy).toBeTruthy();

    const r43b = ws2.sections
      .flatMap((s) => s.requirements)
      .find((r) => r.requirementCode === '4.3')!;
    expect(r43b.findingCount).toBe(1);

    // Hallazgo mapeado a su requisito y sección vía snapshot.
    const f = ws2.findings[0]!;
    expect(f.requirementCode).toBe('4.3');
    expect(f.sectionCode).toBe('4');
    // Evidencia mapeada a su requisito.
    expect(ws2.evidence[0]!.requirementCode).toBe('4.1');

    // --- Aislamiento por organización (§46) ---
    const otherOrg = newId();
    const otherUser = newId();
    await db().organization.create({ data: { id: otherOrg, name: `Org ${otherOrg.slice(0, 8)}` } });
    await db().user.create({ data: { id: otherUser, email: `u-${otherUser}@example.test` } });
    await db().membership.create({
      data: { organizationId: otherOrg, userId: otherUser, role: 'owner' },
    });
    await expect(getAuditWorkspace(otherOrg, otherUser, auditId)).rejects.toBeInstanceOf(
      AuditWorkspaceNotFoundError,
    );
  });
});

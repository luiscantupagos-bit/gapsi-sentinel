/**
 * AUDIT-009 — Hardening transversal del Audit Engine (DB, §33/§34).
 *
 * E2E lógico de extremo a extremo con un Framework Package pequeño:
 *   import → audit → prepare → evaluate → evidence → finding → CAPA → score →
 *   complete → formal report → transition comparison (sin mutar lo histórico).
 *
 * Además blinda invariantes de cierre encontrados en la auditoría AUDIT-009:
 *   - readiness consistente: `transitionAudit(...,'completed')` directo exige la
 *     misma preparación que `completeAudit` (no se alcanza `completed` sin evaluar).
 *   - convert Finding→CAPA idempotente (doble conversión = misma CAPA).
 *   - auditoría `closed` en solo lectura (setChecklistResult rechazado).
 *   - el informe formal expone el autor de evidencia (capturedBy) — sin migración.
 *   - informe: evaluados + pendientes + no_aplica == total (conteos del motor).
 *
 * GOTCHA: `vitest run tests/db --no-file-parallelism` y DATABASE_URL en
 * localhost/IPv6 (el contenedor sólo responde en localhost/IPv6).
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, newId } from './_helpers';
import {
  AuditValidationError,
  addEvidence,
  completeAudit,
  createAudit,
  generateChecklist,
  getExecutionData,
  setChecklistResult,
  transitionAudit,
} from '@/server/audits';
import { getAuditScore } from '@/server/audit-scoring';
import { convertFindingToCapa, createFinding } from '@/server/audit-findings';
import { buildAuditFormalReport } from '@/server/audit-report';
import { getFrameworkTransition } from '@/server/framework-transition';
import { importFrameworkPackage } from '@/server/framework-import';
import { DEMO_TRANSITION_V1_PACKAGE, DEMO_TRANSITION_V2_PACKAGE } from '@/features/audit-engine';

async function makeOrg(): Promise<{ orgId: string; userId: string; email: string }> {
  const orgId = newId();
  const userId = newId();
  const email = `u-${userId}@example.test`;
  await db().organization.create({ data: { id: orgId, name: `Org ${orgId.slice(0, 8)}` } });
  await db().user.create({ data: { id: userId, email } });
  await db().membership.create({ data: { organizationId: orgId, userId, role: 'owner' } });
  await db().site.create({ data: { id: newId(), organizationId: orgId, name: 'Sitio' } });
  return { orgId, userId, email };
}

async function importPair(orgId: string, userId: string) {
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

function rowByCode(rows: Awaited<ReturnType<typeof getExecutionData>>['rows'], code: string) {
  const r = rows.find((x) => x.requirementCode === code);
  if (!r) throw new Error(`sin fila para ${code}`);
  return r;
}

/** Crea una auditoría lista para ejecución y congela el checklist de la versión. */
async function newAuditWithChecklist(orgId: string, userId: string, versionId: string) {
  const auditId = await createAudit(orgId, userId, {
    title: 'Auditoría E2E',
    auditType: 'internal',
    scope: 'Planta',
    criteria: 'Marco demo de transición',
    leadAuditorUserId: userId,
  });
  await generateChecklist(orgId, userId, auditId, { templateVersionId: versionId });
  return auditId;
}

/** Evalúa TODOS los requisitos; marca `ncCode` como no conforme y el resto conforme. */
async function evaluateAll(orgId: string, userId: string, auditId: string, ncCode: string) {
  const { rows } = await getExecutionData(orgId, auditId);
  for (const r of rows) {
    await setChecklistResult(orgId, userId, r.checklistItemId!, {
      result: r.requirementCode === ncCode ? 'no_conforme' : 'conforme',
    });
  }
  return rows;
}

describe.skipIf(!hasDb)('AUDIT-009 · E2E del Audit Engine', () => {
  it('import→audit→prepare→evaluate→evidence→finding→CAPA→score→complete→report→transition', async () => {
    const { orgId, userId, email } = await makeOrg();
    const { frameworkId, v1, v2 } = await importPair(orgId, userId);

    const auditId = await newAuditWithChecklist(orgId, userId, v1);
    const rows = await evaluateAll(orgId, userId, auditId, '8.4');
    expect(rows.length).toBe(5);

    // Evidencia (el autor capturedBy se persiste con el actor).
    await addEvidence(orgId, userId, auditId, {
      evidenceType: 'document',
      description: 'Procedimiento vigente con revisión por la dirección.',
      checklistItemId: rowByCode(rows, '4.1').checklistItemId,
    });

    // Hallazgo sobre el requisito no conforme → CAPA bidireccional.
    const findingId = await createFinding(orgId, userId, {
      auditId,
      snapshotId: rowByCode(rows, '8.4').snapshotId,
      title: 'Control sin evidencia',
      description: 'No se evidencia el control requerido.',
      classification: 'minor_nc',
      severity: 'medium',
    });
    const capaId = await convertFindingToCapa(orgId, userId, findingId);
    // Idempotente: una segunda conversión devuelve la MISMA CAPA.
    const capaId2 = await convertFindingToCapa(orgId, userId, findingId);
    expect(capaId2).toBe(capaId);
    const capaCount = await db().capa.count({ where: { organizationId: orgId, findingId } });
    expect(capaCount).toBe(1);

    // Score: 5 evaluados, 0 pendientes.
    const score = await getAuditScore(orgId, auditId);
    expect(score.overall.evaluated).toBe(5);
    expect(score.overall.pending).toBe(0);
    expect(score.overall.progressPct).toBe(100);

    // Readiness: ruta de estados hasta under_review, luego completar.
    await transitionAudit(orgId, userId, auditId, 'planned');
    await transitionAudit(orgId, userId, auditId, 'in_progress');
    await transitionAudit(orgId, userId, auditId, 'report_drafting');
    await transitionAudit(orgId, userId, auditId, 'under_review');
    await completeAudit(orgId, userId, auditId);
    const completed = await db().audit.findFirst({ where: { id: auditId, organizationId: orgId } });
    expect(completed?.status).toBe('completed');

    // Informe formal: conteos coherentes (motor) y autor de evidencia resuelto.
    const report = await buildAuditFormalReport(orgId, userId, auditId);
    const s = report.summary;
    expect(s.requirements).toBe(5);
    expect(s.evaluated + s.pending + s.notApplicable).toBe(s.requirements);
    expect(report.evidence.length).toBe(1);
    expect(report.evidence[0]!.addedBy).toBe(email); // capturedBy resuelto (no null)

    // Comparar versiones NO muta la auditoría histórica ligada a v1.
    const before = await db().auditRequirementSnapshot.findMany({
      where: { auditId, organizationId: orgId },
      select: { id: true, requirementCode: true, templateVersionId: true },
      orderBy: { sequence: 'asc' },
    });
    await getFrameworkTransition(orgId, frameworkId, v1, v2);
    const after = await db().auditRequirementSnapshot.findMany({
      where: { auditId, organizationId: orgId },
      select: { id: true, requirementCode: true, templateVersionId: true },
      orderBy: { sequence: 'asc' },
    });
    expect(after).toEqual(before);
    expect(after.every((x) => x.templateVersionId === v1)).toBe(true);
  });

  it('readiness: transitionAudit→completed directo se rechaza con requisitos sin evaluar (BUG-2)', async () => {
    const { orgId, userId } = await makeOrg();
    const { v1 } = await importPair(orgId, userId);
    const auditId = await newAuditWithChecklist(orgId, userId, v1);
    // Sólo 1 de 5 evaluado → preparación parcial de evaluación.
    const { rows } = await getExecutionData(orgId, auditId);
    await setChecklistResult(orgId, userId, rows[0]!.checklistItemId!, { result: 'conforme' });
    // Camino de estados hasta under_review (única fuente desde la que es legal).
    await transitionAudit(orgId, userId, auditId, 'planned');
    await transitionAudit(orgId, userId, auditId, 'in_progress');
    await transitionAudit(orgId, userId, auditId, 'report_drafting');
    await transitionAudit(orgId, userId, auditId, 'under_review');
    // Vía directa a 'completed' (no la UI) → rechazada por readiness, igual que completeAudit.
    await expect(transitionAudit(orgId, userId, auditId, 'completed')).rejects.toBeInstanceOf(
      AuditValidationError,
    );
    const still = await db().audit.findFirst({ where: { id: auditId, organizationId: orgId } });
    expect(still?.status).toBe('under_review');
  });

  it('auditoría cerrada queda en solo lectura: setChecklistResult se rechaza', async () => {
    const { orgId, userId } = await makeOrg();
    const { v1 } = await importPair(orgId, userId);
    const auditId = await newAuditWithChecklist(orgId, userId, v1);
    const rows = await evaluateAll(orgId, userId, auditId, '8.4');
    await transitionAudit(orgId, userId, auditId, 'planned');
    await transitionAudit(orgId, userId, auditId, 'in_progress');
    await transitionAudit(orgId, userId, auditId, 'report_drafting');
    await transitionAudit(orgId, userId, auditId, 'under_review');
    await completeAudit(orgId, userId, auditId);
    await transitionAudit(orgId, userId, auditId, 'closed');
    await expect(
      setChecklistResult(orgId, userId, rows[0]!.checklistItemId!, { result: 'parcial' }),
    ).rejects.toBeInstanceOf(AuditValidationError);
  });

  it('aislamiento: otra organización no puede construir el informe formal (404)', async () => {
    const a = await makeOrg();
    const { v1 } = await importPair(a.orgId, a.userId);
    const auditId = await newAuditWithChecklist(a.orgId, a.userId, v1);
    await evaluateAll(a.orgId, a.userId, auditId, '8.4');
    const b = await makeOrg();
    await expect(buildAuditFormalReport(b.orgId, b.userId, auditId)).rejects.toThrow();
  });
});

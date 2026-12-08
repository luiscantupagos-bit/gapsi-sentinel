/**
 * AUDIT-003 — Ejecución universal de auditoría (DB).
 *
 * Cubre creación con versión EXACTA, preparación idempotente, evaluación,
 * scoring configurable conectado (progreso ≠ cumplimiento), política NA,
 * evidencia, hallazgos (separados), CAPA bidireccional e idempotente,
 * compleción con readiness, y aislamiento por organización. Reutiliza la
 * infraestructura existente (sin modelos paralelos). Datos PERSISTEN (patrón de
 * la suite de auditorías): cada test siembra una organización nueva.
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, newId, seedOrgWithPublishedTemplate } from './_helpers';
import {
  AuditPreparationIntegrityError,
  AuditValidationError,
  checkPreparationIntegrity,
  completeAudit,
  createAudit,
  generateChecklist,
  getExecutionData,
  setChecklistResult,
  transitionAudit,
} from '@/server/audits';
import {
  AuditScoreNotFoundError,
  getAuditExecutionSummary,
  getAuditScore,
} from '@/server/audit-scoring';
import { convertFindingToCapa, createFinding, getFindingDetail } from '@/server/audit-findings';
import { importFrameworkPackage } from '@/server/framework-import';
import { SAMPLE_ISO9001_LIKE_PACKAGE, type FrameworkPackage } from '@/features/audit-engine';

/** Clona el paquete de muestra con un código único (evita colisiones en master). */
function pkgWithCode(code: string): FrameworkPackage {
  return {
    ...SAMPLE_ISO9001_LIKE_PACKAGE,
    framework: { ...SAMPLE_ISO9001_LIKE_PACKAGE.framework, code },
  };
}

/** Importa una versión publicada CON scoringConfig y devuelve su id. */
async function importScoringVersion(
  orgId: string | null,
  userId: string,
  scope: 'organization' | 'master',
): Promise<string> {
  const code = `EXEC-${newId().slice(0, 8)}`;
  const res = await importFrameworkPackage(pkgWithCode(code), {
    scope,
    organizationId: scope === 'organization' ? orgId : null,
    createdBy: userId,
  });
  return res.versionId;
}

async function makeAudit(
  orgId: string,
  userId: string,
  versionId: string,
): Promise<{ auditId: string; items: Awaited<ReturnType<typeof getExecutionData>>['rows'] }> {
  const auditId = await createAudit(orgId, userId, {
    title: 'Auditoría de ejecución',
    auditType: 'internal',
    scope: 'Planta Norte',
    criteria: 'Criterios documentados',
    leadAuditorUserId: userId,
  });
  await generateChecklist(orgId, userId, auditId, { templateVersionId: versionId });
  const exec = await getExecutionData(orgId, auditId);
  return { auditId, items: exec.rows };
}

function itemByReq(
  items: Awaited<ReturnType<typeof getExecutionData>>['rows'],
  code: string,
): string {
  const row = items.find((r) => r.requirementCode === code);
  if (!row?.checklistItemId) throw new Error(`No checklist item for ${code}`);
  return row.checklistItemId;
}

describe.skipIf(!hasDb)('AUDIT-003 — creación y binding de versión exacta', () => {
  it('liga la auditoría a la versión EXACTA publicada (sin resolver "última")', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId } = await makeAudit(fx.orgId, fx.userId, versionId);
    const audit = await db().audit.findFirst({ where: { id: auditId, organizationId: fx.orgId } });
    expect(audit?.templateVersionId).toBe(versionId);
    const snaps = await db().auditRequirementSnapshot.findMany({
      where: { auditId, organizationId: fx.orgId },
    });
    expect(snaps.every((s) => s.templateVersionId === versionId)).toBe(true);
  });

  it('rechaza generar checklist contra una versión draft o archivada', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    // Crea una versión y vuélvela draft/archivada directamente (owner, bypass RLS en test).
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const auditDraft = await createAudit(fx.orgId, fx.userId, {
      title: 'A',
      scope: 's',
      criteria: 'c',
      leadAuditorUserId: fx.userId,
    });
    await db().templateVersion.update({ where: { id: versionId }, data: { status: 'archived' } });
    await expect(
      generateChecklist(fx.orgId, fx.userId, auditDraft, { templateVersionId: versionId }),
    ).rejects.toBeInstanceOf(AuditValidationError);
  });

  it('una auditoría de la organización puede ejecutar una versión MASTER', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const masterVersion = await importScoringVersion(null, fx.userId, 'master');
    const { items } = await makeAudit(fx.orgId, fx.userId, masterVersion);
    expect(items.length).toBe(3);
  });
});

describe.skipIf(!hasDb)('AUDIT-003 — preparación idempotente', () => {
  it('genera snapshots ordenados con guía; regenerar es idempotente', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const auditId = await createAudit(fx.orgId, fx.userId, {
      title: 'Prep',
      scope: 's',
      criteria: 'c',
      leadAuditorUserId: fx.userId,
    });
    const n1 = await generateChecklist(fx.orgId, fx.userId, auditId, {
      templateVersionId: versionId,
    });
    const n2 = await generateChecklist(fx.orgId, fx.userId, auditId, {
      templateVersionId: versionId,
    });
    expect(n1).toBe(3);
    expect(n2).toBe(3);
    const snaps = await db().auditRequirementSnapshot.findMany({
      where: { auditId, organizationId: fx.orgId },
      orderBy: { sequence: 'asc' },
    });
    const items = await db().auditChecklistItem.findMany({
      where: { auditId, organizationId: fx.orgId },
    });
    expect(snaps.length).toBe(3); // sin duplicados
    expect(items.length).toBe(3);
    expect(snaps.map((s) => s.requirementCode)).toEqual(['5.1', '8.4', '8.5']);
    expect(snaps[0]!.isCritical).toBe(true); // 5.1 crítico
    expect(snaps[0]!.requirementText).toBeTruthy(); // guía/summary copiado
  });

  it('rechaza mezclar una versión distinta tras preparar', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const v1 = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const v2 = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const auditId = await createAudit(fx.orgId, fx.userId, {
      title: 'Mix',
      scope: 's',
      criteria: 'c',
      leadAuditorUserId: fx.userId,
    });
    await generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: v1 });
    await expect(
      generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: v2 }),
    ).rejects.toBeInstanceOf(AuditValidationError);
  });
});

describe.skipIf(!hasDb)('AUDIT-003 — evaluación y scoring configurable', () => {
  it('conecta scoringConfig: progreso ≠ cumplimiento, por sección y crítico', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId, items } = await makeAudit(fx.orgId, fx.userId, versionId);
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '5.1'), { result: 'conforme' });
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '8.4'), { result: 'parcial' });
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '8.5'), {
      result: 'no_conforme',
    });

    const score = await getAuditScore(fx.orgId, auditId);
    expect(score.method).toBe('weighted_status');
    expect(score.overall.progressPct).toBe(100);
    expect(score.overall.compliancePct).toBe(50); // (1+0.5+0)/3
    expect(score.hasCompliance).toBe(true);
    expect(score.overall.criticalUnmet).toBe(0); // 5.1 conforme
    const sec8 = score.sections.find((s) => s.code === '8');
    expect(sec8?.score.compliancePct).toBe(25); // (0.5+0)/2
  });

  it('un crítico no conforme eleva críticos incumplidos', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId, items } = await makeAudit(fx.orgId, fx.userId, versionId);
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '5.1'), {
      result: 'no_conforme',
    });
    const score = await getAuditScore(fx.orgId, auditId);
    expect(score.overall.criticalUnmet).toBe(1);
  });

  it('sin scoringConfig → no_score: sólo progreso, cumplimiento null', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    // La versión del seed base NO tiene scoringConfig.
    const auditId = await createAudit(fx.orgId, fx.userId, {
      title: 'NoScore',
      scope: 's',
      criteria: 'c',
      leadAuditorUserId: fx.userId,
    });
    await generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: fx.versionId });
    const exec = await getExecutionData(fx.orgId, auditId);
    await setChecklistResult(fx.orgId, fx.userId, exec.rows[0]!.checklistItemId!, {
      result: 'conforme',
    });
    const score = await getAuditScore(fx.orgId, auditId);
    expect(score.method).toBe('no_score');
    expect(score.overall.compliancePct).toBeNull();
    expect(score.overall.progressPct).toBeGreaterThan(0);
  });
});

describe.skipIf(!hasDb)('AUDIT-003 — política No aplica', () => {
  it('rechaza NA sin motivo y acepta NA con motivo (excluye del cumplimiento)', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId, items } = await makeAudit(fx.orgId, fx.userId, versionId);
    const target = itemByReq(items, '8.5');
    await expect(
      setChecklistResult(fx.orgId, fx.userId, target, { result: 'no_aplica' }),
    ).rejects.toBeInstanceOf(AuditValidationError);
    // Con motivo (comment) se acepta.
    await setChecklistResult(fx.orgId, fx.userId, target, {
      result: 'no_aplica',
      comment: 'No hay proveedores externos en el alcance.',
    });
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '5.1'), { result: 'conforme' });
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '8.4'), { result: 'conforme' });
    const score = await getAuditScore(fx.orgId, auditId);
    expect(score.overall.notApplicable).toBe(1);
    expect(score.overall.compliancePct).toBe(100); // 8.5 excluido del denominador
  });
});

describe.skipIf(!hasDb)('AUDIT-003 — evidencia, hallazgos y CAPA', () => {
  it('evidencia enlazada; hallazgos separados y múltiples; CAPA bidireccional idempotente', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId, items } = await makeAudit(fx.orgId, fx.userId, versionId);
    const snap = items.find((r) => r.requirementCode === '8.5')!;

    // Evaluar no conforme NO crea hallazgo automático (separación evaluación↔hallazgo).
    await setChecklistResult(fx.orgId, fx.userId, snap.checklistItemId!, { result: 'no_conforme' });
    const noFindings = await db().auditFinding.count({
      where: { auditId, organizationId: fx.orgId },
    });
    expect(noFindings).toBe(0);

    // Dos hallazgos para el MISMO requisito (1 evaluación → múltiples hallazgos).
    const f1 = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: snap.snapshotId,
      title: 'Instructivo ausente',
      description: 'No se encontró el instructivo vigente en el punto de uso.',
      classification: 'minor_nc',
      severity: 'medium',
    });
    const f2 = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: snap.snapshotId,
      title: 'Registro incompleto',
      classification: 'observation',
    });
    const year = new Date().getUTCFullYear();
    expect((await getFindingDetail(fx.orgId, f1)).finding.folio).toBe(`HAL-${year}-0001`);
    expect((await getFindingDetail(fx.orgId, f2)).finding.folio).toBe(`HAL-${year}-0002`);

    // CAPA desde hallazgo: bidireccional (finding.capaId + capa.findingId, sourceType audit_nc).
    const capaId = await convertFindingToCapa(fx.orgId, fx.userId, f1);
    const capa = await db().capa.findFirst({ where: { id: capaId, organizationId: fx.orgId } });
    expect(capa?.findingId).toBe(f1);
    expect(capa?.sourceType).toBe('audit_nc');
    expect((await getFindingDetail(fx.orgId, f1)).finding.capaId).toBe(capaId);
    // Idempotente: segunda conversión devuelve la misma CAPA.
    expect(await convertFindingToCapa(fx.orgId, fx.userId, f1)).toBe(capaId);

    // Evidencia enlazada al checklist item.
    const { addEvidence } = await import('@/server/audits');
    await addEvidence(fx.orgId, fx.userId, auditId, {
      evidenceType: 'document',
      description: 'Procedimiento PRO-01',
      checklistItemId: snap.checklistItemId,
    });
    const evCount = await db().auditEvidence.count({
      where: { auditId, organizationId: fx.orgId },
    });
    expect(evCount).toBe(1);

    // Resumen de ejecución compone todo.
    const summary = await getAuditExecutionSummary(fx.orgId, auditId);
    expect(summary.findings.total).toBe(2);
    expect(summary.openCapa).toBeGreaterThanOrEqual(1);
    expect(summary.evidenceCount).toBe(1);
    expect(summary.framework.versionLabel).toBe('muestra-2015');
  });
});

describe.skipIf(!hasDb)('AUDIT-003 — compleción con readiness', () => {
  async function drive(orgId: string, userId: string, auditId: string) {
    await transitionAudit(orgId, userId, auditId, 'planned');
    await transitionAudit(orgId, userId, auditId, 'in_progress');
    await transitionAudit(orgId, userId, auditId, 'report_drafting');
    await transitionAudit(orgId, userId, auditId, 'under_review');
  }

  it('no completa sin preparar', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const auditId = await createAudit(fx.orgId, fx.userId, {
      title: 'Vacía',
      scope: 's',
      criteria: 'c',
      leadAuditorUserId: fx.userId,
    });
    await expect(completeAudit(fx.orgId, fx.userId, auditId)).rejects.toBeInstanceOf(
      AuditValidationError,
    );
  });

  it('no completa con requisitos pendientes', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId, items } = await makeAudit(fx.orgId, fx.userId, versionId);
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '5.1'), { result: 'conforme' });
    await drive(fx.orgId, fx.userId, auditId);
    await expect(completeAudit(fx.orgId, fx.userId, auditId)).rejects.toBeInstanceOf(
      AuditValidationError,
    );
  });

  it('completa cuando todo está evaluado; historial y score estable', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId, items } = await makeAudit(fx.orgId, fx.userId, versionId);
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '5.1'), { result: 'conforme' });
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '8.4'), { result: 'conforme' });
    await setChecklistResult(fx.orgId, fx.userId, itemByReq(items, '8.5'), { result: 'conforme' });
    await drive(fx.orgId, fx.userId, auditId);
    const score = await completeAudit(fx.orgId, fx.userId, auditId, { conclusion: 'Cierre OK' });
    expect(score.overall.compliancePct).toBe(100);

    const audit = await db().audit.findFirst({ where: { id: auditId, organizationId: fx.orgId } });
    expect(audit?.status).toBe('completed');
    expect(audit?.conclusion).toBe('Cierre OK');
    const completedEvent = await db().auditStatusHistory.findFirst({
      where: { auditId, organizationId: fx.orgId, event: 'audit.completed' },
    });
    expect(completedEvent).toBeTruthy();
    // Snapshots preservados (no se destruyen al completar).
    expect(
      await db().auditRequirementSnapshot.count({ where: { auditId, organizationId: fx.orgId } }),
    ).toBe(3);
    // Score estable tras completar.
    const after = await getAuditScore(fx.orgId, auditId);
    expect(after.overall.compliancePct).toBe(100);
  });
});

describe.skipIf(!hasDb)('AUDIT-003 — aislamiento por organización', () => {
  it('otra organización no puede puntuar una auditoría ajena', async () => {
    const a = await seedOrgWithPublishedTemplate(db());
    const b = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(a.orgId, a.userId, 'organization');
    const { auditId } = await makeAudit(a.orgId, a.userId, versionId);
    await expect(getAuditScore(b.orgId, auditId)).rejects.toBeInstanceOf(AuditScoreNotFoundError);
    await expect(getAuditExecutionSummary(b.orgId, auditId)).rejects.toBeInstanceOf(
      AuditScoreNotFoundError,
    );
  });
});

// ---------------------------------------------------------------------------
// INTEGRIDAD DE PREPARACIÓN (cierre AUDIT-003): EXPECTED vs ACTUAL, 1:1,
// detección de parcial / inconsistente / otra versión. Los estados corruptos se
// construyen por inserción directa (owner) porque los servicios no los producen
// y los snapshots/items son no-borrables.
// ---------------------------------------------------------------------------

async function versionReqs(versionId: string) {
  return db().templateRequirement.findMany({
    where: { templateVersionId: versionId },
    orderBy: { position: 'asc' },
    select: { id: true, code: true, title: true, isCritical: true },
  });
}

async function insertSnapshot(
  orgId: string,
  auditId: string,
  versionId: string,
  req: { id: string; code: string; title: string; isCritical: boolean },
  sequence: number,
  withItem = true,
): Promise<string> {
  const snap = await db().auditRequirementSnapshot.create({
    data: {
      organizationId: orgId,
      auditId,
      templateVersionId: versionId,
      requirementId: req.id,
      requirementCode: req.code,
      requirementTitle: req.title,
      isCritical: req.isCritical,
      sequence,
    },
  });
  if (withItem) {
    await db().auditChecklistItem.create({
      data: { organizationId: orgId, auditId, snapshotId: snap.id, result: 'no_evaluado' },
    });
  }
  return snap.id;
}

async function bareAudit(orgId: string, userId: string): Promise<string> {
  return createAudit(orgId, userId, {
    title: 'Integridad',
    scope: 's',
    criteria: 'c',
    leadAuditorUserId: userId,
  });
}

describe.skipIf(!hasDb)('AUDIT-003 — integridad de preparación', () => {
  it('A · 0 snapshots / 0 items → prepara completa', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const auditId = await bareAudit(fx.orgId, fx.userId);
    const check = await checkPreparationIntegrity(db(), fx.orgId, auditId);
    expect(check.status).toBe('empty');
    const n = await generateChecklist(fx.orgId, fx.userId, auditId, {
      templateVersionId: versionId,
    });
    expect(n).toBe(3);
    const after = await checkPreparationIntegrity(db(), fx.orgId, auditId);
    expect(after.status).toBe('complete');
    expect(after.count).toBe(3);
  });

  it('B · preparar dos veces → mismo número de snapshots/items (idempotente)', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const auditId = await bareAudit(fx.orgId, fx.userId);
    await generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: versionId });
    await generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: versionId });
    expect(
      await db().auditRequirementSnapshot.count({ where: { auditId, organizationId: fx.orgId } }),
    ).toBe(3);
    expect(
      await db().auditChecklistItem.count({ where: { auditId, organizationId: fx.orgId } }),
    ).toBe(3);
  });

  it('C · preparación parcial (2 de 3) → prepare, score y complete rechazan', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const reqs = await versionReqs(versionId);
    const auditId = await bareAudit(fx.orgId, fx.userId);
    await insertSnapshot(fx.orgId, auditId, versionId, reqs[0]!, 1);
    await insertSnapshot(fx.orgId, auditId, versionId, reqs[1]!, 2);
    // H + I + prepare: todos rechazan la preparación parcial.
    await expect(
      generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: versionId }),
    ).rejects.toBeInstanceOf(AuditPreparationIntegrityError);
    await expect(getAuditScore(fx.orgId, auditId)).rejects.toBeInstanceOf(
      AuditPreparationIntegrityError,
    );
    await expect(completeAudit(fx.orgId, fx.userId, auditId)).rejects.toBeInstanceOf(
      AuditPreparationIntegrityError,
    );
  });

  it('D · snapshot sin checklist item → rechaza', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const reqs = await versionReqs(versionId);
    const auditId = await bareAudit(fx.orgId, fx.userId);
    await insertSnapshot(fx.orgId, auditId, versionId, reqs[0]!, 1, true);
    await insertSnapshot(fx.orgId, auditId, versionId, reqs[1]!, 2, true);
    await insertSnapshot(fx.orgId, auditId, versionId, reqs[2]!, 3, false); // sin item
    await expect(getAuditScore(fx.orgId, auditId)).rejects.toMatchObject({ reason: 'partial' });
  });

  it('E · snapshot/item de un requisito ajeno → inconsistente', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const otherVersion = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const reqs = await versionReqs(versionId);
    const foreign = (await versionReqs(otherVersion))[0]!;
    const auditId = await bareAudit(fx.orgId, fx.userId);
    for (let i = 0; i < reqs.length; i++)
      await insertSnapshot(fx.orgId, auditId, versionId, reqs[i]!, i + 1);
    // Extra snapshot con requisito que NO pertenece a la versión ligada.
    await insertSnapshot(fx.orgId, auditId, versionId, foreign, 4);
    await expect(getAuditScore(fx.orgId, auditId)).rejects.toMatchObject({
      reason: 'inconsistent',
    });
  });

  it('F · counts iguales pero requisito equivocado → inconsistente', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const otherVersion = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const reqs = await versionReqs(versionId);
    const foreign = (await versionReqs(otherVersion))[0]!;
    const auditId = await bareAudit(fx.orgId, fx.userId);
    // 3 snapshots (= expected count) pero uno con requisito ajeno.
    await insertSnapshot(fx.orgId, auditId, versionId, reqs[0]!, 1);
    await insertSnapshot(fx.orgId, auditId, versionId, reqs[1]!, 2);
    await insertSnapshot(fx.orgId, auditId, versionId, foreign, 3);
    await expect(getAuditScore(fx.orgId, auditId)).rejects.toBeInstanceOf(
      AuditPreparationIntegrityError,
    );
  });

  it('G · snapshots de otra TemplateVersion → prepare rechaza (cross_version)', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionA = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const versionB = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const reqsB = await versionReqs(versionB);
    const auditId = await bareAudit(fx.orgId, fx.userId);
    for (let i = 0; i < reqsB.length; i++)
      await insertSnapshot(fx.orgId, auditId, versionB, reqsB[i]!, i + 1);
    await expect(
      generateChecklist(fx.orgId, fx.userId, auditId, { templateVersionId: versionA }),
    ).rejects.toMatchObject({ reason: 'cross_version' });
  });

  it('J · preparación normal completa sigue funcionando (score y complete)', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importScoringVersion(fx.orgId, fx.userId, 'organization');
    const { auditId, items } = await makeAudit(fx.orgId, fx.userId, versionId);
    for (const r of items)
      await setChecklistResult(fx.orgId, fx.userId, r.checklistItemId!, { result: 'conforme' });
    const score = await getAuditScore(fx.orgId, auditId);
    expect(score.overall.compliancePct).toBe(100);
    await transitionAudit(fx.orgId, fx.userId, auditId, 'planned');
    await transitionAudit(fx.orgId, fx.userId, auditId, 'in_progress');
    await transitionAudit(fx.orgId, fx.userId, auditId, 'report_drafting');
    await transitionAudit(fx.orgId, fx.userId, auditId, 'under_review');
    const final = await completeAudit(fx.orgId, fx.userId, auditId);
    expect(final.overall.compliancePct).toBe(100);
  });
});

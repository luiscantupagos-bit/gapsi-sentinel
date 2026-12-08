/**
 * AUDIT-004 — Demostración técnica de extremo a extremo con ISO 9001:2015 (DB).
 *
 * Importa el package REAL como master, crea una auditoría ligada a esa versión
 * EXACTA, prepara el checklist (65 requisitos), evalúa una muestra (conforme,
 * parcial, no conforme, no aplica justificado), adjunta evidencia, levanta un
 * hallazgo, lo convierte en CAPA y calcula el score conectado al scoringConfig del
 * package. NO completa la auditoría: quedan requisitos pendientes (sin compleción
 * falsa). Reutiliza el motor de ejecución AUDIT-003 sin modelos paralelos.
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, seedOrgWithPublishedTemplate } from './_helpers';
import {
  AuditValidationError,
  addEvidence,
  createAudit,
  generateChecklist,
  getExecutionData,
  setChecklistResult,
  transitionAudit,
} from '@/server/audits';
import { getAuditExecutionSummary, getAuditScore } from '@/server/audit-scoring';
import { convertFindingToCapa, createFinding } from '@/server/audit-findings';
import { importFrameworkPackage } from '@/server/framework-import';
import { ISO_9001_2015_PACKAGE, ISO_9001_2015_SOURCE_METADATA } from '@/framework-packages/iso9001';

async function importIsoMaster(userId: string): Promise<string> {
  const res = await importFrameworkPackage(ISO_9001_2015_PACKAGE, {
    scope: 'master',
    createdBy: userId,
    sourceMetadata: ISO_9001_2015_SOURCE_METADATA,
  });
  return res.versionId;
}

function rowByCode(rows: Awaited<ReturnType<typeof getExecutionData>>['rows'], code: string) {
  const row = rows.find((r) => r.requirementCode === code);
  if (!row) throw new Error(`sin fila para ${code}`);
  return row;
}

describe.skipIf(!hasDb)('AUDIT-004 — ejecución ISO 9001 de extremo a extremo', () => {
  it('prepara 65 requisitos, evalúa muestra, evidencia, hallazgo→CAPA y puntúa; no completa con pendientes', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importIsoMaster(fx.userId);

    // 1. Auditoría ligada a la versión EXACTA del master ISO 9001.
    const auditId = await createAudit(fx.orgId, fx.userId, {
      title: 'Auditoría interna ISO 9001:2015',
      auditType: 'internal',
      scope: 'Centro de distribución',
      criteria: 'ISO 9001:2015',
      leadAuditorUserId: fx.userId,
    });
    const n = await generateChecklist(fx.orgId, fx.userId, auditId, {
      templateVersionId: versionId,
    });
    expect(n).toBe(65);
    const audit = await db().audit.findFirst({ where: { id: auditId, organizationId: fx.orgId } });
    expect(audit?.templateVersionId).toBe(versionId);

    const { rows } = await getExecutionData(fx.orgId, auditId);
    expect(rows.length).toBe(65);

    // 2. Evaluación de muestra (conforme / parcial / no conforme / no aplica justificado).
    await setChecklistResult(fx.orgId, fx.userId, rowByCode(rows, '4.1').checklistItemId!, {
      result: 'conforme',
    });
    await setChecklistResult(fx.orgId, fx.userId, rowByCode(rows, '4.2').checklistItemId!, {
      result: 'parcial',
    });
    await setChecklistResult(fx.orgId, fx.userId, rowByCode(rows, '4.3').checklistItemId!, {
      result: 'no_conforme',
    });
    // 8.3.1 No aplica: requiere justificación (nunca silencioso).
    await expect(
      setChecklistResult(fx.orgId, fx.userId, rowByCode(rows, '8.3.1').checklistItemId!, {
        result: 'no_aplica',
      }),
    ).rejects.toBeInstanceOf(AuditValidationError);
    await setChecklistResult(fx.orgId, fx.userId, rowByCode(rows, '8.3.1').checklistItemId!, {
      result: 'no_aplica',
      comment:
        'La organización no realiza diseño y desarrollo; exclusión justificada en el alcance (4.3).',
    });

    // 3. Evidencia enlazada a un requisito conforme.
    await addEvidence(fx.orgId, fx.userId, auditId, {
      evidenceType: 'document',
      description: 'Análisis FODA/PESTEL vigente con revisión por la dirección.',
      checklistItemId: rowByCode(rows, '4.1').checklistItemId,
    });

    // 4. Hallazgo sobre el requisito no conforme (acción humana explícita) → CAPA bidireccional.
    const findingId = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rowByCode(rows, '4.3').snapshotId,
      title: 'Alcance del SGC sin documentar',
      description: 'No existe información documentada del alcance ni justificación de exclusiones.',
      classification: 'minor_nc',
      severity: 'medium',
    });
    const capaId = await convertFindingToCapa(fx.orgId, fx.userId, findingId);
    const capa = await db().capa.findFirst({ where: { id: capaId, organizationId: fx.orgId } });
    expect(capa?.findingId).toBe(findingId);
    expect(capa?.sourceType).toBe('audit_nc');

    // 5. Score conectado al scoringConfig del package: progreso ≠ cumplimiento.
    const score = await getAuditScore(fx.orgId, auditId);
    expect(score.method).toBe('weighted_status');
    expect(score.hasCompliance).toBe(true);
    // 4 de 65 evaluados.
    expect(score.overall.progressPct).toBeCloseTo((4 / 65) * 100, 1);
    // 3 puntuables: (1 + 0.5 + 0) / 3 = 50 ; el NA se excluye del denominador.
    expect(score.overall.compliancePct).toBe(50);
    expect(score.overall.notApplicable).toBe(1);
    expect(score.overall.criticalUnmet).toBe(0); // ISO 9001 no declara requisitos críticos

    const summary = await getAuditExecutionSummary(fx.orgId, auditId);
    expect(summary.framework.versionLabel).toBe('2015');
    expect(summary.findings.total).toBe(1);
    expect(summary.openCapa).toBeGreaterThanOrEqual(1);
    expect(summary.evidenceCount).toBe(1);

    // 6. NO se completa: 61 requisitos siguen pendientes (sin compleción falsa).
    await transitionAudit(fx.orgId, fx.userId, auditId, 'planned');
    await transitionAudit(fx.orgId, fx.userId, auditId, 'in_progress');
    await transitionAudit(fx.orgId, fx.userId, auditId, 'report_drafting');
    await transitionAudit(fx.orgId, fx.userId, auditId, 'under_review');
    const { completeAudit } = await import('@/server/audits');
    await expect(completeAudit(fx.orgId, fx.userId, auditId)).rejects.toBeInstanceOf(
      AuditValidationError,
    );
    const still = await db().audit.findFirst({ where: { id: auditId, organizationId: fx.orgId } });
    expect(still?.status).toBe('under_review'); // permanece en ejecución, no completada
  });
});

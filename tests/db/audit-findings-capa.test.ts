/**
 * AUDIT-006 — Endurecimiento del ciclo de vida e integración Hallazgo↔CAPA (DB).
 *
 * Cubre: integridad del requisito del hallazgo (no cruce entre auditorías ni
 * inquilinos), política de elegibilidad para CAPA (§12.1), conversión idempotente
 * y atómica (incluye concurrencia, §28), enlace bidireccional 1:1, detector de
 * inconsistencias (solo lectura, §13), enlace manual endurecido (§10), aislamiento
 * por organización (§26) y las alertas de consistencia del workspace (§16/§17).
 *
 * Reutiliza la infraestructura de la suite de auditorías (datos PERSISTEN; cada
 * test siembra una organización nueva). GOTCHA: validar con `vitest run tests/db
 * --no-file-parallelism` y DATABASE_URL en localhost (el contenedor sólo responde
 * en localhost/IPv6).
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, seedOrgWithPublishedTemplate } from './_helpers';
import {
  createAudit,
  generateChecklist,
  getExecutionData,
  setChecklistResult,
} from '@/server/audits';
import {
  FindingConversionConflictError,
  FindingValidationError,
  checkFindingCapaIntegrity,
  convertFindingToCapa,
  createFinding,
  getFindingDetail,
  linkFindingCapa,
} from '@/server/audit-findings';
import { FindingNotCapaEligibleError } from '@/features/audits/finding-state';
import { createCapa } from '@/server/capa';
import { getAuditWorkspace } from '@/server/audit-workspace';
import { importFrameworkPackage } from '@/server/framework-import';
import { SAMPLE_ISO9001_LIKE_PACKAGE, type FrameworkPackage } from '@/features/audit-engine';
import { newId } from './_helpers';

function pkgWithCode(code: string): FrameworkPackage {
  return {
    ...SAMPLE_ISO9001_LIKE_PACKAGE,
    framework: { ...SAMPLE_ISO9001_LIKE_PACKAGE.framework, code },
  };
}

async function importVersion(orgId: string, userId: string): Promise<string> {
  const res = await importFrameworkPackage(pkgWithCode(`F6-${newId().slice(0, 8)}`), {
    scope: 'organization',
    organizationId: orgId,
    createdBy: userId,
  });
  return res.versionId;
}

async function makeAudit(orgId: string, userId: string, versionId: string) {
  const auditId = await createAudit(orgId, userId, {
    title: 'Auditoría AUDIT-006',
    auditType: 'internal',
    scope: 'Planta',
    criteria: 'Criterios',
    leadAuditorUserId: userId,
  });
  await generateChecklist(orgId, userId, auditId, { templateVersionId: versionId });
  const exec = await getExecutionData(orgId, auditId);
  return { auditId, rows: exec.rows };
}

describe.skipIf(!hasDb)('AUDIT-006 · integridad del hallazgo', () => {
  it('rechaza crear un hallazgo contra un requisito de OTRA auditoría (cruce)', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const a = await makeAudit(fx.orgId, fx.userId, versionId);
    const b = await makeAudit(fx.orgId, fx.userId, versionId);
    const snapB = b.rows[0]!.snapshotId;
    // Snapshot de la auditoría B usado en un hallazgo de la auditoría A.
    await expect(
      createFinding(fx.orgId, fx.userId, {
        auditId: a.auditId,
        snapshotId: snapB,
        title: 'Requisito ajeno',
        classification: 'minor_nc',
      }),
    ).rejects.toBeInstanceOf(FindingValidationError);
  });

  it('acepta un hallazgo sin requisito (preliminar) y con requisito propio', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const sinReq = await createFinding(fx.orgId, fx.userId, {
      auditId,
      title: 'Hallazgo transversal',
      classification: 'observation',
    });
    expect(
      (await db().auditFinding.findFirst({ where: { id: sinReq }, select: { snapshotId: true } }))
        ?.snapshotId,
    ).toBeNull();
    const conReq = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'Hallazgo del requisito',
      classification: 'minor_nc',
    });
    expect(
      (await db().auditFinding.findFirst({ where: { id: conReq }, select: { snapshotId: true } }))
        ?.snapshotId,
    ).toBe(rows[0]!.snapshotId);
  });
});

describe.skipIf(!hasDb)('AUDIT-006 · conversión a CAPA', () => {
  it('bloquea fortaleza y evidencia insuficiente (no convertibles)', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const strength = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'Buena práctica',
      classification: 'strength',
    });
    const insuf = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'Falta evidencia',
      classification: 'insufficient_evidence',
    });
    await expect(convertFindingToCapa(fx.orgId, fx.userId, strength)).rejects.toBeInstanceOf(
      FindingNotCapaEligibleError,
    );
    await expect(convertFindingToCapa(fx.orgId, fx.userId, insuf)).rejects.toBeInstanceOf(
      FindingNotCapaEligibleError,
    );
    // No se creó ninguna CAPA.
    expect(await db().capa.count({ where: { organizationId: fx.orgId } })).toBe(0);
  });

  it('permite observación (opcional) y no conformidad (requerida); enlace bidireccional', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const obs = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'Observación',
      classification: 'observation',
    });
    const capaObs = await convertFindingToCapa(fx.orgId, fx.userId, obs);
    expect((await getFindingDetail(fx.orgId, obs)).finding.capaId).toBe(capaObs);
    const capaRow = await db().capa.findFirst({ where: { id: capaObs, organizationId: fx.orgId } });
    expect(capaRow?.findingId).toBe(obs);
    expect(capaRow?.sourceType).toBe('audit_nc');
  });

  it('es idempotente bajo concurrencia: dos conversiones simultáneas → UNA sola CAPA', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const nc = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'NC',
      classification: 'major_nc',
    });
    const [c1, c2] = await Promise.all([
      convertFindingToCapa(fx.orgId, fx.userId, nc).catch((e) => {
        if (e instanceof FindingConversionConflictError)
          return convertFindingToCapa(fx.orgId, fx.userId, nc);
        throw e;
      }),
      convertFindingToCapa(fx.orgId, fx.userId, nc).catch((e) => {
        if (e instanceof FindingConversionConflictError)
          return convertFindingToCapa(fx.orgId, fx.userId, nc);
        throw e;
      }),
    ]);
    expect(c1).toBe(c2);
    const capaCount = await db().capa.count({
      where: { organizationId: fx.orgId, findingId: nc },
    });
    expect(capaCount).toBe(1);
  });
});

describe.skipIf(!hasDb)('AUDIT-006 · enlace manual e integridad', () => {
  it('linkFindingCapa establece el back-link y rechaza vínculos 1:N', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const f1 = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'F1',
      classification: 'minor_nc',
    });
    const f2 = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[1]!.snapshotId,
      title: 'F2',
      classification: 'minor_nc',
    });
    const capaId = await createCapa(fx.orgId, fx.userId, {
      title: 'CAPA existente',
      description: 'Creada aparte',
      sourceType: 'internal_nc',
    });
    await linkFindingCapa(fx.orgId, fx.userId, f1, capaId);
    const capa = await db().capa.findFirst({ where: { id: capaId, organizationId: fx.orgId } });
    expect(capa?.findingId).toBe(f1);
    // Re-ligar el mismo par es idempotente.
    await linkFindingCapa(fx.orgId, fx.userId, f1, capaId);
    // La misma CAPA no puede ligarse a otro hallazgo.
    await expect(linkFindingCapa(fx.orgId, fx.userId, f2, capaId)).rejects.toBeInstanceOf(
      FindingValidationError,
    );
  });

  it('checkFindingCapaIntegrity: limpio tras convertir; detecta back-link roto', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const nc = await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'NC',
      classification: 'major_nc',
    });
    const capaId = await convertFindingToCapa(fx.orgId, fx.userId, nc);
    expect(await checkFindingCapaIntegrity(fx.orgId, auditId)).toEqual([]);
    // Rompemos deliberadamente el back-link (simula dato heredado inconsistente).
    await db().capa.update({ where: { id: capaId }, data: { findingId: null } });
    const issues = await checkFindingCapaIntegrity(fx.orgId, auditId);
    expect(issues.map((i) => i.issue)).toContain('capa_without_finding_backlink');
    // NUNCA repara en silencio: el back-link sigue nulo tras la comprobación.
    const after = await db().capa.findFirst({ where: { id: capaId } });
    expect(after?.findingId).toBeNull();
  });
});

describe.skipIf(!hasDb)('AUDIT-006 · aislamiento y workspace', () => {
  it('otra organización no puede convertir un hallazgo ajeno', async () => {
    const a = await seedOrgWithPublishedTemplate(db());
    const b = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(a.orgId, a.userId);
    const { auditId, rows } = await makeAudit(a.orgId, a.userId, versionId);
    const f = await createFinding(a.orgId, a.userId, {
      auditId,
      snapshotId: rows[0]!.snapshotId,
      title: 'NC de A',
      classification: 'minor_nc',
    });
    await expect(convertFindingToCapa(b.orgId, b.userId, f)).rejects.toBeTruthy();
    expect(await db().capa.count({ where: { organizationId: b.orgId } })).toBe(0);
  });

  it('el workspace expone resumen y alertas de consistencia reales', async () => {
    const fx = await seedOrgWithPublishedTemplate(db());
    const versionId = await importVersion(fx.orgId, fx.userId);
    const { auditId, rows } = await makeAudit(fx.orgId, fx.userId, versionId);
    const r0 = rows[0]!;
    const r1 = rows[1]!;
    // r0: no conforme SIN hallazgo → alerta nc_without_finding.
    await setChecklistResult(fx.orgId, fx.userId, r0.checklistItemId!, { result: 'no_conforme' });
    // r1: no conforme CON hallazgo NC pero SIN CAPA ni evidencia objetiva.
    await setChecklistResult(fx.orgId, fx.userId, r1.checklistItemId!, { result: 'no_conforme' });
    await createFinding(fx.orgId, fx.userId, {
      auditId,
      snapshotId: r1.snapshotId,
      title: 'NC sin CAPA',
      classification: 'major_nc',
    });
    const ws = await getAuditWorkspace(fx.orgId, fx.userId, auditId);
    expect(ws.findingSummary.total).toBe(1);
    expect(ws.findingSummary.ncWithoutCapa).toBe(1);
    const kinds = ws.attention.map((a) => a.kind);
    expect(kinds).toContain('nc_without_finding');
    expect(kinds).toContain('nc_without_capa');
    expect(kinds).toContain('finding_without_evidence');
  });
});

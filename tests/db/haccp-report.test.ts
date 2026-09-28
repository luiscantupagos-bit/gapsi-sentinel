/**
 * HACCP-007 — builder del Plan HACCP formal: carga de VERSIÓN EXACTA, snapshot P1-P8 histórico,
 * readiness, aislamiento por organización y por versión.
 */
import { describe, expect, it } from 'vitest';
import { db, hasDb, seedOrgWithPublishedTemplate } from './_helpers';
import {
  createHaccpPlan,
  createHaccpVersion,
  getHaccpPlanDetail,
  publishHaccpVersion,
  saveIntendedUse,
  addTeamMember,
  HaccpNotFoundError,
} from '@/server/haccp';
import { addProcessStep, getPlanFlow } from '@/server/haccp-flow';
import { addHazard, getHazardAnalysis } from '@/server/haccp-hazards';
import { saveAssessment, saveControlPlan, getControlMeasures } from '@/server/haccp-control';
import { buildHaccpFormalPlan, defaultHaccpReportVersionId } from '@/server/haccp-report';

async function setup() {
  const fx = await seedOrgWithPublishedTemplate(db());
  const planId = await createHaccpPlan(fx.orgId, fx.userId, {
    title: 'Plan formal',
    scope: 'Recepción a empaque',
    productProcess: 'Huevo fresco',
    responsibleUserId: fx.userId,
  });
  const d = await getHaccpPlanDetail(fx.orgId, planId);
  const versionId = d.active!.id;
  await addProcessStep(fx.orgId, fx.userId, versionId, { name: 'Recepción' });
  const flow = await getPlanFlow(fx.orgId, planId);
  const stepLogical = flow.steps[0]!.processStepId;
  await addHazard(fx.orgId, fx.userId, versionId, {
    sourceType: 'process_step',
    processStepId: stepLogical,
    hazardType: 'biological',
    name: 'Salmonella spp.',
    probability: 4,
    severity: 5,
  });
  const hz = (await getHazardAnalysis(fx.orgId, planId))!.stepGroups[0]!.hazards[0]!;
  // Árbol P1-P8: P1 Sí → P2 Sí → P6 No → P7 Sí → P8 No = PPRO.
  await saveAssessment(fx.orgId, fx.userId, versionId, {
    hazardLogicalId: hz.hazardLogicalId,
    answers: [
      { questionId: 'P1', answer: 'yes' },
      { questionId: 'P2', answer: 'yes' },
      { questionId: 'P6', answer: 'no' },
      { questionId: 'P7', answer: 'yes' },
      { questionId: 'P8', answer: 'no' },
    ],
    justification: 'Sin etapa posterior que lo elimine.',
  });
  const cm = (await getControlMeasures(fx.orgId, planId))!;
  await saveControlPlan(fx.orgId, fx.userId, cm.assessments[0]!.id, {
    controlMeasure: 'Cadena de frío',
    actionCriterion: 'Certificado vigente',
    monitoringWhat: 'Certificado',
    monitoringHow: 'Documental',
    monitoringWho: 'Calidad',
    monitoringWhen: 'Cada recepción',
    correction: 'Retener lote',
    disposition: 'Segregar y evaluar',
    correctiveAction: 'Notificar al proveedor',
  });
  await saveIntendedUse(fx.orgId, fx.userId, versionId, {
    intendedUse: 'Consumo tras cocción',
    intendedConsumer: 'Público general',
  });
  return { orgId: fx.orgId, owner: fx.userId, planId, versionId };
}

describe.skipIf(!hasDb)('HACCP-007 — builder del Plan HACCP formal', () => {
  it('carga la VERSIÓN EXACTA con producto/uso previsto/etapas/evaluación', async () => {
    const ctx = await setup();
    const data = await buildHaccpFormalPlan(ctx.orgId, ctx.planId, ctx.versionId);
    expect(data.plan.productProcess).toBe('Huevo fresco');
    expect(data.intendedUse.intendedUse).toBe('Consumo tras cocción');
    expect(data.steps).toHaveLength(1);
    expect(data.steps[0]!.name).toBe('Recepción');
    expect(data.assessments).toHaveLength(1);
    const a = data.assessments[0]!;
    expect(a.classification).toBe('ppro');
    expect(a.plan?.disposition).toBe('Segregar y evaluar');
    // Disposición ≠ corrección ≠ acción correctiva (tres campos distintos).
    expect(a.plan?.correction).toBe('Retener lote');
    expect(a.plan?.correctiveAction).toBe('Notificar al proveedor');
  });

  it('SNAPSHOT histórico P1-P8: el camino guarda el questionText de ESA evaluación', async () => {
    const ctx = await setup();
    const data = await buildHaccpFormalPlan(ctx.orgId, ctx.planId, ctx.versionId);
    const path = data.assessments[0]!.path;
    expect(path.map((p) => p.questionId)).toEqual(['P1', 'P2', 'P6', 'P7', 'P8']);
    expect(path.map((p) => p.answer)).toEqual(['yes', 'yes', 'no', 'yes', 'no']);
    // El texto NO es el id ni un placeholder: es el snapshot real de la pregunta.
    expect(path[0]!.questionText.length).toBeGreaterThan(10);
    expect(path[0]!.questionText).not.toBe('P1');
    expect(data.assessments[0]!.methodKey).toBe('iso22000-p1p8');
  });

  it('readiness evalúa los 12 pasos con estado real', async () => {
    const ctx = await setup();
    const data = await buildHaccpFormalPlan(ctx.orgId, ctx.planId, ctx.versionId);
    const { computeHaccpReadiness } = await import('@/features/haccp/haccp-report');
    const r = computeHaccpReadiness(data);
    expect(r).toHaveLength(12);
    expect(r[2]!.status).toBe('complete'); // uso previsto (core presente)
    expect(r[4]!.status).toBe('pending'); // confirmación in situ no realizada
    expect(data.totals.ppro).toBe(1);
  });

  it('DENY cross-tenant: otra organización → NotFound', async () => {
    const ctx = await setup();
    const other = await setup();
    await expect(
      buildHaccpFormalPlan(other.orgId, ctx.planId, ctx.versionId),
    ).rejects.toBeInstanceOf(HaccpNotFoundError);
  });

  it('DENY versión ajena: versionId de otro plan → NotFound', async () => {
    const ctx = await setup();
    const other = await setup();
    await expect(
      buildHaccpFormalPlan(ctx.orgId, ctx.planId, other.versionId),
    ).rejects.toBeInstanceOf(HaccpNotFoundError);
  });

  it('aislamiento por versión: v1 publicada conserva sus datos tras crear v2', async () => {
    const ctx = await setup();
    await addTeamMember(ctx.orgId, ctx.owner, ctx.versionId, { userId: ctx.owner, isLeader: true });
    await publishHaccpVersion(ctx.orgId, ctx.owner, ctx.planId);
    const v1 = ctx.versionId;
    await createHaccpVersion(ctx.orgId, ctx.owner, ctx.planId, 'minor', 'Ajuste menor');

    const dataV1 = await buildHaccpFormalPlan(ctx.orgId, ctx.planId, v1);
    expect(dataV1.version.versionLabel).toBe('v1.0');
    expect(dataV1.assessments[0]!.classification).toBe('ppro');
    // La versión por defecto ahora es la vigente publicada (v1.0), no el borrador v1.1.
    const def = await defaultHaccpReportVersionId(ctx.orgId, ctx.planId);
    expect(def).toBe(v1);
  });
});

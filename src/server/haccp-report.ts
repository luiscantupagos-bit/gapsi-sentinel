/**
 * HACCP-007 — builder del Plan HACCP FORMAL. Carga UNA versión EXACTA (no `activeVersion`) y
 * arma el DTO `HaccpFormalPlanData` que consume el renderer puro `renderHaccpPlanReportHtml`.
 *
 * Versión exacta (§5/§6): recibe `planVersionId`, valida misma organización + mismo plan; cross
 * tenant / versión ajena → NotFound. Una versión histórica NUNCA toma datos de otra (todas las
 * tablas hijas son version-owned y se consultan por `planVersionId`). Sin N+1: un solo fan-out.
 */
import { getPrisma, withOrgContext } from './db';
import { HaccpNotFoundError, memberDirectory } from './haccp';
import { getOrganizationProfile, listOrganizationSites } from './organization';
import {
  DEFAULT_RISK_MATRIX,
  riskBand,
  RISK_BAND_LABEL,
  hazardTypeLabel,
  hazardAnalysisCompleteness,
  type RiskMatrixConfig,
} from '@/features/haccp/haccp-hazards';
import {
  ANSWER_LABEL,
  classificationLabel,
  isControlPlanComplete,
} from '@/features/haccp/haccp-control';
import {
  stepTypeLabel,
  connectionTypeLabel,
  stepNumber,
  orderSteps,
} from '@/features/haccp/haccp-flow';
import {
  inputTypeLabel,
  inputSourceLabel,
  outputTypeLabel,
  destinationTypeLabel,
  hazardContextLabel,
} from '@/features/haccp/haccp-process';
import {
  validationStatusLabel,
  validationResultLabel,
  validationMethodLabel,
} from '@/features/haccp/haccp-validation';
import {
  verificationScopeLabel,
  verificationFrequencyLabel,
  verificationDefStatusLabel,
  verificationResultLabel,
  recordStrategyLabel,
} from '@/features/haccp/haccp-verification';
import {
  HACCP_VERSION_STATUS_LABEL,
  HACCP_REFERENCE_KIND_LABEL,
  type HaccpVersionStatus,
} from '@/features/haccp/haccp-state';
import type {
  HaccpFormalPlanData,
  HaccpReportSourceRef,
  HaccpReportHazardGroup,
  HaccpReportHazardRow,
} from '@/features/haccp/haccp-report';

// HARDENING: las fechas del plan (emisión, próxima revisión, validación…) son fechas de
// CALENDARIO guardadas a medianoche UTC. Formatear en zona local corría el día a −1 (p. ej.
// 2026-08-01 → «31/7/2026»). Se fija timeZone UTC para que el documento muestre la fecha real.
const fmt = (d: Date | string | null | undefined): string | null =>
  d ? new Date(d).toLocaleDateString('es-MX', { timeZone: 'UTC' }) : null;
const clean = (s: string | null | undefined): string | null => (s && s.trim() ? s : null);

/** Versión por defecto para el reporte cuando la ruta no pide una explícita: vigente, si no la última. */
export async function defaultHaccpReportVersionId(
  organizationId: string,
  planId: string,
): Promise<string | null> {
  const plan = await getPrisma().haccpPlan.findFirst({
    where: { id: planId, organizationId },
    select: { currentVersionId: true },
  });
  if (!plan) return null;
  if (plan.currentVersionId) return plan.currentVersionId;
  const latest = await getPrisma().haccpPlanVersion.findFirst({
    where: { organizationId, planId },
    orderBy: [{ isCurrent: 'desc' }, { createdAt: 'desc' }],
    select: { id: true },
  });
  return latest?.id ?? null;
}

/** Arma el DTO completo del Plan HACCP formal para UNA versión exacta. */
export async function buildHaccpFormalPlan(
  organizationId: string,
  planId: string,
  planVersionId: string,
): Promise<HaccpFormalPlanData> {
  return withOrgContext(organizationId, async (tx) => {
    const version = await tx.haccpPlanVersion.findFirst({
      where: { id: planVersionId, organizationId, planId },
    });
    if (!version) throw new HaccpNotFoundError();
    const plan = await tx.haccpPlan.findFirst({ where: { id: planId, organizationId } });
    if (!plan) throw new HaccpNotFoundError();

    const [
      team,
      references,
      steps,
      connections,
      inputs,
      outputs,
      destinations,
      hazards,
      assessments,
      controlPlans,
      validations,
      verificationDefs,
      matrixRow,
      versions,
    ] = await Promise.all([
      tx.haccpTeamMember.findMany({
        where: { organizationId, planVersionId },
        orderBy: { sortOrder: 'asc' },
      }),
      tx.haccpSourceReference.findMany({
        where: { organizationId, planVersionId },
        orderBy: { sortOrder: 'asc' },
      }),
      tx.haccpProcessStep.findMany({
        where: { organizationId, planVersionId },
        orderBy: { sequence: 'asc' },
      }),
      tx.haccpProcessConnection.findMany({
        where: { organizationId, planVersionId },
        orderBy: { sequence: 'asc' },
      }),
      tx.haccpProcessInput.findMany({
        where: { organizationId, planVersionId },
        orderBy: { sortOrder: 'asc' },
      }),
      tx.haccpProcessOutput.findMany({
        where: { organizationId, planVersionId },
        orderBy: { sortOrder: 'asc' },
      }),
      tx.haccpProcessOutputDestination.findMany({
        where: { organizationId, planVersionId },
        orderBy: { sortOrder: 'asc' },
      }),
      tx.haccpHazard.findMany({ where: { organizationId, planVersionId } }),
      tx.haccpControlAssessment.findMany({ where: { organizationId, planVersionId } }),
      tx.haccpControlPlan.findMany({ where: { organizationId, planVersionId } }),
      tx.haccpControlValidation.findMany({ where: { organizationId, planVersionId } }),
      tx.haccpVerificationDefinition.findMany({ where: { organizationId, planVersionId } }),
      tx.haccpRiskMatrixConfig.findFirst({ where: { organizationId, planVersionId } }),
      tx.haccpPlanVersion.findMany({
        where: { organizationId, planId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    // Ocurrencias de verificación: históricas, por planId (no version-scoped).
    const defLogicalIds = verificationDefs.map((d) => d.verificationLogicalId);
    const occurrences = defLogicalIds.length
      ? await tx.haccpVerificationOccurrence.findMany({
          where: { organizationId, planId, verificationLogicalId: { in: defLogicalIds } },
        })
      : [];

    const dir = await memberDirectory(organizationId);
    const nameOf = (id: string | null | undefined): string | null =>
      id ? (dir.get(id) ?? null) : null;
    const profile = await getOrganizationProfile(organizationId);
    const sites = await listOrganizationSites(organizationId);
    const siteName = plan.siteId ? (sites.find((s) => s.id === plan.siteId)?.name ?? null) : null;

    // Índices en memoria (join por identidad lógica).
    const orderedSteps = orderSteps(steps as { sequence: number }[]) as typeof steps;
    const stepNum = new Map<string, string>();
    const stepName = new Map<string, string>();
    orderedSteps.forEach((s, i) => {
      stepNum.set(s.processStepId, stepNumber(i));
      stepName.set(s.processStepId, s.name);
    });
    const matLabel = new Map<string, string>();
    references
      .filter((r) => r.referenceKind === 'material')
      .forEach((r) =>
        matLabel.set(r.id, `${r.sourceCodeSnapshot ?? ''} · ${r.sourceTitleSnapshot ?? ''}`.trim()),
      );
    const planByMeasure = new Map(controlPlans.map((p) => [p.controlMeasureLogicalId, p]));
    const hazardByLogical = new Map(hazards.map((h) => [h.hazardLogicalId, h]));

    const hazardSourceLabel = (h: (typeof hazards)[number]): string =>
      h.sourceType === 'process_step'
        ? `${stepNum.get(h.processStepId ?? '') ?? '—'} · ${stepName.get(h.processStepId ?? '') ?? '—'}`
        : (matLabel.get(h.sourceReferenceId ?? '') ?? 'Materia prima');

    // ---- Fuentes documentales -------------------------------------------------
    const mapRef = (r: (typeof references)[number]): HaccpReportSourceRef => ({
      kindLabel:
        HACCP_REFERENCE_KIND_LABEL[r.referenceKind as keyof typeof HACCP_REFERENCE_KIND_LABEL] ??
        r.referenceKind,
      code: clean(r.sourceCodeSnapshot),
      title: clean(r.sourceTitleSnapshot),
      versionLabel: clean(r.sourceVersionLabelSnapshot),
      statusLabel: clean(r.sourceStatusSnapshot),
      category: clean(r.category),
      notes: clean(r.notes),
    });
    const productRefs = references.filter((r) => r.referenceKind === 'product').map(mapRef);
    const materialRefs = references.filter((r) => r.referenceKind === 'material').map(mapRef);
    const recordDocs = references
      .filter((r) => r.referenceKind === 'document' || r.referenceKind === 'prerequisite')
      .map((r) => ({
        kindLabel:
          HACCP_REFERENCE_KIND_LABEL[r.referenceKind as keyof typeof HACCP_REFERENCE_KIND_LABEL] ??
          r.referenceKind,
        code: clean(r.sourceCodeSnapshot),
        title: clean(r.sourceTitleSnapshot),
        versionLabel: clean(r.sourceVersionLabelSnapshot),
        strategyLabel: null,
      }));

    // ---- Etapas (entradas/salidas/destinos) -----------------------------------
    const reportSteps = orderedSteps.map((s, i) => {
      const stepInputs = inputs
        .filter((inp) => inp.processStepId === s.processStepId)
        .map((inp) => ({
          name: inp.name,
          typeLabel: inputTypeLabel(inp.inputType),
          sourceLabel: inputSourceLabel(inp.sourceType),
          origin:
            clean(inp.supplierName) ??
            clean(inp.externalSource) ??
            (inp.sourceProcessStepId ? (stepName.get(inp.sourceProcessStepId) ?? null) : null) ??
            (inp.sourceReferenceId ? (matLabel.get(inp.sourceReferenceId) ?? null) : null),
        }));
      const stepOutputs = outputs
        .filter((o) => o.processStepId === s.processStepId)
        .map((o) => ({
          name: o.name,
          typeLabel: outputTypeLabel(o.outputType),
          condition: clean(o.conditionStatus),
          destinations: destinations
            .filter((d) => d.outputLogicalId === o.outputLogicalId)
            .map((d) => ({
              typeLabel: destinationTypeLabel(d.destinationType),
              label:
                clean(d.destinationExternalText) ??
                (d.destinationProcessStepId
                  ? (stepName.get(d.destinationProcessStepId) ?? null)
                  : null) ??
                clean(d.label),
            })),
        }));
      return {
        number: stepNumber(i),
        name: s.name,
        stepTypeLabel: stepTypeLabel(s.stepType),
        area: clean(s.area),
        responsibleName: nameOf(s.responsibleUserId) ?? clean(s.responsibleRole),
        responsibleRole: clean(s.responsibleRole),
        equipment: clean(s.equipment),
        description: clean(s.description),
        parameters: clean(s.parameters),
        notes: clean(s.notes),
        inputs: stepInputs,
        outputs: stepOutputs,
      };
    });
    const reportConnections = connections.map((c) => ({
      fromName: stepName.get(c.fromStepId) ?? c.fromStepId,
      toName: stepName.get(c.toStepId) ?? c.toStepId,
      typeLabel: connectionTypeLabel(c.connectionType),
      label: clean(c.label),
    }));

    // ---- Peligros (matriz + grupos materias/proceso) --------------------------
    const matrix: RiskMatrixConfig = matrixRow
      ? {
          probabilityScale:
            matrixRow.probabilityScale as unknown as RiskMatrixConfig['probabilityScale'],
          severityScale: matrixRow.severityScale as unknown as RiskMatrixConfig['severityScale'],
          scoreFormula: matrixRow.scoreFormula,
          significanceThreshold: matrixRow.significanceThreshold,
        }
      : DEFAULT_RISK_MATRIX;

    const mapHazardRow = (h: (typeof hazards)[number]): HaccpReportHazardRow => ({
      contextLabel: h.contextType ? hazardContextLabel(h.contextType) : null,
      typeLabel: hazardTypeLabel(h.hazardType),
      name: h.name,
      originOrCause: clean(h.originOrCause),
      probability: h.probability,
      severity: h.severity,
      riskScore: h.riskScore,
      bandLabel: RISK_BAND_LABEL[riskBand(h.riskScore, matrix.significanceThreshold)],
      significant: h.isSignificant,
      justification: clean(h.significanceReason),
      existingControlMeasure: clean(h.existingControlMeasure),
    });

    const groupBy = <K>(
      rows: (typeof hazards)[number][],
      keyOf: (h: (typeof hazards)[number]) => K,
      labelOf: (h: (typeof hazards)[number]) => string,
    ) => {
      const map = new Map<K, HaccpReportHazardGroup>();
      for (const h of rows) {
        const k = keyOf(h);
        if (!map.has(k)) map.set(k, { title: labelOf(h), subtitle: null, rows: [] });
        map.get(k)!.rows.push(mapHazardRow(h));
      }
      return [...map.values()];
    };
    const materialHazardGroups = groupBy(
      hazards.filter((h) => h.sourceType === 'material'),
      (h) => h.sourceReferenceId ?? '',
      (h) => matLabel.get(h.sourceReferenceId ?? '') ?? 'Materia prima',
    );
    const processHazardGroups = groupBy(
      hazards.filter((h) => h.sourceType === 'process_step'),
      (h) => h.processStepId ?? '',
      (h) => hazardSourceLabel(h),
    );

    // ---- Evaluaciones P1-P8 (snapshot) ----------------------------------------
    const reportAssessments = assessments.map((a) => {
      const path = (
        a.answers as unknown as { questionId: string; questionText?: string; answer: string }[]
      ).map((r) => ({
        questionId: r.questionId,
        // §33: usa el TEXTO snapshot guardado; no reconstruye desde el árbol vigente.
        questionText: r.questionText ?? r.questionId,
        answer: r.answer,
        answerLabel: ANSWER_LABEL[r.answer as keyof typeof ANSWER_LABEL] ?? r.answer,
      }));
      const hazard = hazardByLogical.get(a.hazardLogicalId);
      const plan2 = planByMeasure.get(a.controlMeasureLogicalId) ?? null;
      return {
        hazardName: hazard?.name ?? '(peligro eliminado)',
        sourceLabel: hazard ? hazardSourceLabel(hazard) : '—',
        classification: a.classification,
        classificationLabel: classificationLabel(a.classification),
        classificationSource: a.classificationSource,
        methodKey: a.methodKey,
        methodVersion: a.methodVersion,
        path,
        justification: clean(a.justification),
        needsReview: !hazard || !hazard.isSignificant,
        plan: plan2
          ? {
              controlMeasure: clean(plan2.controlMeasure),
              criticalLimit: clean(plan2.criticalLimit),
              actionCriterion: clean(plan2.actionCriterion),
              monitoringWhat: clean(plan2.monitoringWhat),
              monitoringHow: clean(plan2.monitoringHow),
              monitoringWho: clean(plan2.monitoringWho),
              monitoringWhen: clean(plan2.monitoringWhen),
              correction: clean(plan2.correction),
              disposition: clean(plan2.disposition),
              correctiveAction: clean(plan2.correctiveAction),
              recordReference: clean(plan2.recordReference),
            }
          : null,
      };
    });

    // ---- Validaciones ---------------------------------------------------------
    const reportValidations = validations.map((v) => {
      const hazard = hazardByLogical.get(v.hazardLogicalId);
      const plan2 = planByMeasure.get(v.controlMeasureLogicalId) ?? null;
      const pending = v.status === 'pending' || !v.result;
      return {
        hazardName: hazard?.name ?? '(peligro eliminado)',
        classificationLabel: classificationLabel(plan2?.classification ?? 'other'),
        controlMeasure: clean(plan2?.controlMeasure),
        criticalLimit: clean(plan2?.criticalLimit),
        actionCriterion: clean(plan2?.actionCriterion),
        statusLabel: validationStatusLabel(v.status),
        resultLabel: validationResultLabel(v.result),
        objective: clean(v.objective),
        methodLabel: validationMethodLabel(v.methodType),
        technicalBasis: clean(v.technicalBasis),
        acceptanceCriteria: clean(v.acceptanceCriteria),
        evidenceSummary: clean(v.evidenceSummary),
        conclusion: clean(v.conclusion),
        performedByName: nameOf(v.performedByUserId) ?? clean(v.performedByExternalName),
        reviewedByName: nameOf(v.reviewedByUserId),
        performedAtLabel: fmt(v.performedAt),
        nextValidationAtLabel: fmt(v.nextValidationAt),
        pending,
      };
    });

    // ---- Verificación (definiciones + última/próxima ejecución) ---------------
    const occByLogical = new Map<string, typeof occurrences>();
    for (const o of occurrences) {
      if (!occByLogical.has(o.verificationLogicalId)) occByLogical.set(o.verificationLogicalId, []);
      occByLogical.get(o.verificationLogicalId)!.push(o);
    }
    const reportVerificationDefs = verificationDefs.map((d) => {
      const occ = occByLogical.get(d.verificationLogicalId) ?? [];
      const completed = occ
        .filter((o) => o.completedAt)
        .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime());
      const upcoming = occ
        .filter((o) => o.status === 'scheduled' && o.dueAt)
        .sort((a, b) => new Date(a.dueAt!).getTime() - new Date(b.dueAt!).getTime());
      const relatedParts: string[] = [];
      if (d.hazardLogicalId) relatedParts.push(hazardByLogical.get(d.hazardLogicalId)?.name ?? '');
      const rel = relatedParts.filter(Boolean).join(' · ');
      return {
        title: d.title,
        scopeLabel: verificationScopeLabel(d.scopeType),
        purpose: clean(d.purpose),
        relatedTo: rel || null,
        methodLabel: clean(d.method),
        responsibleName: nameOf(d.responsibleUserId) ?? clean(d.responsibleRole),
        frequencyLabel: verificationFrequencyLabel(d.frequencyType),
        recordStrategyLabel: recordStrategyLabel(d.recordStrategy),
        evidenceRequired: d.evidenceRequired,
        statusLabel: verificationDefStatusLabel(d.status),
        lastResultLabel: completed[0]?.result
          ? verificationResultLabel(completed[0]!.result)
          : null,
        lastExecutionLabel: fmt(completed[0]?.completedAt),
        nextExecutionLabel: fmt(upcoming[0]?.dueAt),
      };
    });

    // ---- Totales / completitud ------------------------------------------------
    const significant = hazards.filter((h) => h.isSignificant);
    const assessedLogicalIds = new Set(assessments.map((a) => a.hazardLogicalId));
    const materialHazards = hazards.filter((h) => h.sourceType === 'material');
    const stepHazards = hazards.filter((h) => h.sourceType === 'process_step');
    const hc = hazardAnalysisCompleteness({
      totalMaterials: references.filter((r) => r.referenceKind === 'material').length,
      materialsWithHazards: new Set(materialHazards.map((h) => h.sourceReferenceId ?? '')).size,
      totalSteps: orderedSteps.length,
      stepsWithHazards: new Set(stepHazards.map((h) => h.processStepId ?? '')).size,
      significantWithoutControl: significant.filter(
        (h) => !assessedLogicalIds.has(h.hazardLogicalId),
      ).length,
    });
    const byClass = (c: string) => reportAssessments.filter((a) => a.classification === c);
    const incompletePlans = reportAssessments.filter(
      (a) =>
        (a.classification === 'pcc' || a.classification === 'ppro') &&
        !isControlPlanComplete(a.classification, a.plan),
    ).length;
    const limitsPending =
      byClass('pcc').filter((a) => !a.plan?.criticalLimit).length +
      byClass('ppro').filter((a) => !a.plan?.actionCriterion).length;
    const monitoringWithoutRecord = reportAssessments.filter(
      (a) =>
        (a.classification === 'pcc' || a.classification === 'ppro') && !a.plan?.recordReference,
    ).length;
    const validatedSatisfactory = reportValidations.filter(
      (v) => v.resultLabel && !v.pending,
    ).length;
    const validationsPending = reportValidations.filter((v) => v.pending).length;

    const status = version.status as HaccpVersionStatus;
    const watermark: 'draft' | 'obsolete' | null =
      status === 'draft' || status === 'in_review'
        ? 'draft'
        : status === 'obsolete'
          ? 'obsolete'
          : null;

    return {
      plan: {
        code: plan.code,
        title: plan.title,
        statusLabel: HACCP_VERSION_STATUS_LABEL[status] ?? version.status,
        scope: clean(version.scope ?? plan.scope),
        productProcess: clean(version.productProcess),
        siteName,
        responsibleName: nameOf(plan.responsibleUserId),
        nextReviewLabel: fmt(plan.nextReviewAt),
        emissionLabel: fmt(version.publishedAt ?? version.createdAt),
      },
      organizationName: profile.name,
      organizationLogoUrl: profile.logoSource,
      version: {
        versionLabel: version.versionLabel,
        status: version.status,
        statusLabel: HACCP_VERSION_STATUS_LABEL[status] ?? version.status,
        isCurrent: version.isCurrent,
        createdAtLabel: fmt(version.createdAt) ?? '—',
        publishedAtLabel: fmt(version.publishedAt),
        changeNotes: clean(version.changeNotes),
      },
      watermark,
      team: team.map((m) => ({
        name: nameOf(m.userId) ?? clean(m.externalName) ?? '—',
        area: clean(m.area),
        jobTitle: clean(m.jobTitle),
        haccpRole: clean(m.haccpRole),
        responsibility: clean(m.responsibility),
        trainingSummary: clean(m.trainingSummary),
        isLeader: m.isLeader,
        isExternal: !m.userId,
      })),
      productRefs,
      materialRefs,
      packagingRefs: [],
      intendedUse: {
        intendedUse: clean(version.intendedUse),
        intendedConsumer: clean(version.intendedConsumer),
        sensitiveGroups: clean(version.sensitiveGroups),
        usageConditions: clean(version.usageConditions),
        distributionConditions: clean(version.distributionConditions),
        preparationOrHandling: clean(version.preparationOrHandling),
        misuseConsiderations: clean(version.misuseConsiderations),
        otherIntendedUseNotes: clean(version.otherIntendedUseNotes),
      },
      steps: reportSteps,
      connections: reportConnections,
      onsite: {
        confirmed: version.flowVerifiedOnSite,
        atLabel: fmt(version.flowVerifiedAt),
        byName: nameOf(version.flowVerifiedBy),
        notes: clean(version.flowVerificationNotes),
      },
      materialHazardGroups,
      processHazardGroups,
      riskMatrix: {
        probabilityScale: matrix.probabilityScale,
        severityScale: matrix.severityScale,
        scoreFormula: matrix.scoreFormula,
        threshold: matrix.significanceThreshold,
      },
      assessments: reportAssessments,
      validations: reportValidations,
      verificationDefs: reportVerificationDefs,
      recordDocs,
      versionHistory: versions.map((v) => {
        const vs = v.status as HaccpVersionStatus;
        return {
          versionLabel: v.versionLabel,
          status: v.status,
          statusLabel: HACCP_VERSION_STATUS_LABEL[vs] ?? v.status,
          isCurrent: v.isCurrent,
          createdAtLabel: fmt(v.createdAt) ?? '—',
          publishedAtLabel: fmt(v.publishedAt),
          changeNotes: clean(v.changeNotes),
        };
      }),
      totals: {
        materialsAnalyzed: hc.materialsAnalyzed,
        materialsTotal: hc.materialsTotal,
        stepsAnalyzed: hc.stepsAnalyzed,
        stepsTotal: hc.stepsTotal,
        significant: significant.length,
        significantWithoutControl: hc.significantWithoutControl,
        evaluated: reportAssessments.length,
        pcc: byClass('pcc').length,
        ppro: byClass('ppro').length,
        ppr: byClass('ppr').length,
        controlledElsewhere: byClass('controlled_elsewhere').length,
        reviewRequired: reportAssessments.filter((a) => a.needsReview).length,
        incompletePlans,
        limitsPending,
        monitoringWithoutRecord,
        validatableTotal: byClass('pcc').length + byClass('ppro').length,
        validatedSatisfactory,
        validationsPending,
        verificationDefs: reportVerificationDefs.length,
      },
    };
  });
}

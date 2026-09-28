/**
 * HACCP-007 — salida formal (render puro `.doc-render`) y estado de preparación (readiness).
 * Cubre: orden de los 12 pasos, 5 preliminares + 7 principios, paso 5 presente, ausencia de
 * «Mapa de proceso»/SIPOC, camino P1-P8 desde snapshot, estados vacíos, sin datos inventados,
 * marca de agua, español, sin UUID.
 */
import { describe, expect, it } from 'vitest';
import {
  renderHaccpPlanReportHtml,
  computeHaccpReadiness,
  READINESS_STATUS_LABEL,
  type HaccpFormalPlanData,
} from '@/features/haccp/haccp-report';

function baseData(over: Partial<HaccpFormalPlanData> = {}): HaccpFormalPlanData {
  const data: HaccpFormalPlanData = {
    plan: {
      code: 'PL-HACCP-001',
      title: 'Plan HACCP para huevo fresco',
      statusLabel: 'Vigente',
      scope: 'Recepción a empaque',
      productProcess: 'Huevo fresco',
      siteName: 'Planta Norte',
      responsibleName: 'Evaluador A',
      nextReviewLabel: '31/01/2027',
      emissionLabel: '01/08/2026',
    },
    organizationName: 'Alimentos Demo A',
    organizationLogoUrl: null,
    version: {
      versionLabel: '1.0',
      status: 'published',
      statusLabel: 'Vigente',
      isCurrent: true,
      createdAtLabel: '01/08/2026',
      publishedAtLabel: '01/08/2026',
      changeNotes: null,
    },
    watermark: null,
    team: [
      {
        name: 'Evaluador A',
        area: 'Calidad',
        jobTitle: 'Jefe de calidad',
        haccpRole: 'Líder',
        responsibility: 'Coordinar',
        trainingSummary: 'HACCP 40h',
        isLeader: true,
        isExternal: false,
      },
    ],
    productRefs: [
      {
        kindLabel: 'Producto',
        code: 'FT-001',
        title: 'Huevo fresco',
        versionLabel: 'v2.0',
        statusLabel: 'Vigente',
        category: null,
        notes: null,
      },
    ],
    materialRefs: [],
    packagingRefs: [],
    intendedUse: {
      intendedUse: 'Consumo tras cocción',
      intendedConsumer: 'Público general',
      sensitiveGroups: null,
      usageConditions: 'Refrigerado',
      distributionConditions: 'Cadena de frío',
      preparationOrHandling: 'Cocción completa',
      misuseConsiderations: 'Consumo crudo',
      otherIntendedUseNotes: null,
    },
    steps: [
      {
        number: '01',
        name: 'Recepción de huevo',
        stepTypeLabel: 'Proceso',
        area: 'Recepción',
        responsibleName: 'Recepción',
        responsibleRole: 'Operario',
        equipment: 'Báscula',
        description: 'Recibir e inspeccionar',
        parameters: 'T ≤ 4 °C',
        notes: null,
        inputs: [
          {
            name: 'Huevo fresco',
            typeLabel: 'Materia prima',
            sourceLabel: 'Proveedor',
            origin: 'Granja Demo',
          },
        ],
        outputs: [
          {
            name: 'Huevo fisurado',
            typeLabel: 'Subproducto',
            condition: 'No conforme',
            destinations: [
              { typeLabel: 'Procesamiento externo', label: 'Huevo líquido' },
              { typeLabel: 'Venta a granel', label: null },
            ],
          },
        ],
      },
    ],
    connections: [
      { fromName: 'Recepción de huevo', toName: 'Ovoscopía', typeLabel: 'Secuencia', label: null },
    ],
    onsite: {
      confirmed: true,
      atLabel: '02/08/2026',
      byName: 'Evaluador A',
      notes: 'Verificado en piso',
    },
    materialHazardGroups: [],
    processHazardGroups: [
      {
        title: '01 · Recepción de huevo',
        subtitle: null,
        rows: [
          {
            contextLabel: 'Etapa',
            typeLabel: 'Biológico',
            name: 'Salmonella spp.',
            originOrCause: 'Contaminación en granja',
            probability: 4,
            severity: 5,
            riskScore: 20,
            bandLabel: 'Alto',
            significant: true,
            justification: 'Score sobre el umbral',
            existingControlMeasure: 'Cadena de frío',
          },
        ],
      },
    ],
    riskMatrix: {
      probabilityScale: [
        { value: 1, label: 'Raro' },
        { value: 5, label: 'Frecuente' },
      ],
      severityScale: [
        { value: 1, label: 'Leve' },
        { value: 5, label: 'Grave' },
      ],
      scoreFormula: 'multiply',
      threshold: 8,
    },
    assessments: [
      {
        hazardName: 'Salmonella spp.',
        sourceLabel: '01 · Recepción de huevo',
        classification: 'ppro',
        classificationLabel: 'PPRO (prerrequisito operativo)',
        classificationSource: 'calculated',
        methodKey: 'iso22000-p1p8',
        methodVersion: '1',
        path: [
          {
            questionId: 'P1',
            questionText:
              '¿El grado de control aplicado a esta medida es suficientemente riguroso?',
            answer: 'yes',
            answerLabel: 'Sí',
          },
          {
            questionId: 'P2',
            questionText: '¿Ha sido la medida de control diseñada específicamente…?',
            answer: 'yes',
            answerLabel: 'Sí',
          },
          {
            questionId: 'P6',
            questionText: '¿Se garantiza la inocuidad aún cuando la medida de control falle?',
            answer: 'no',
            answerLabel: 'No',
          },
          {
            questionId: 'P7',
            questionText: 'Para esta medida de control, ¿se pueden establecer límites críticos?',
            answer: 'yes',
            answerLabel: 'Sí',
          },
          {
            questionId: 'P8',
            questionText: '¿Se pueden realizar correcciones de manera inmediata…?',
            answer: 'no',
            answerLabel: 'No',
          },
        ],
        justification: null,
        needsReview: false,
        plan: {
          controlMeasure: 'Cadena de frío',
          criticalLimit: null,
          actionCriterion: 'Certificado vigente',
          monitoringWhat: 'Certificado',
          monitoringHow: 'Documental',
          monitoringWho: 'Calidad',
          monitoringWhen: 'Cada recepción',
          correction: 'Retener lote',
          disposition: 'Segregar y evaluar',
          correctiveAction: 'Notificar al proveedor',
          recordReference: null,
        },
      },
    ],
    validations: [],
    verificationDefs: [],
    recordDocs: [
      {
        kindLabel: 'Documento',
        code: 'PRO-01',
        title: 'Limpieza',
        versionLabel: 'v1.0',
        strategyLabel: null,
      },
    ],
    versionHistory: [
      {
        versionLabel: '1.0',
        status: 'published',
        statusLabel: 'Vigente',
        isCurrent: true,
        createdAtLabel: '01/08/2026',
        publishedAtLabel: '01/08/2026',
        changeNotes: null,
      },
    ],
    totals: {
      materialsAnalyzed: 0,
      materialsTotal: 0,
      stepsAnalyzed: 1,
      stepsTotal: 1,
      significant: 1,
      significantWithoutControl: 0,
      evaluated: 1,
      pcc: 0,
      ppro: 1,
      ppr: 0,
      controlledElsewhere: 0,
      reviewRequired: 0,
      incompletePlans: 0,
      limitsPending: 0,
      monitoringWithoutRecord: 1,
      validatableTotal: 1,
      validatedSatisfactory: 0,
      validationsPending: 0,
      verificationDefs: 0,
    },
  };
  return { ...data, ...over };
}

describe('renderHaccpPlanReportHtml — estructura y orden', () => {
  it('portada PLAN HACCP con código y título, y los 12 pasos en orden', () => {
    const html = renderHaccpPlanReportHtml(baseData());
    expect(html).toContain('PLAN HACCP');
    expect(html).toContain('PL-HACCP-001');
    expect(html).toContain('Plan HACCP para huevo fresco');
    const order = [
      '1. Equipo HACCP',
      '2. Descripción del producto',
      '3. Uso previsto',
      '4. Elaboración del diagrama de flujo',
      '5. Confirmación in situ del diagrama de flujo',
      '6. Análisis de peligros',
      '7. Determinación de PCC',
      '8. Límites críticos y criterios de acción',
      '9. Sistema de monitoreo',
      '10. Acciones correctivas',
      '11. Validación y verificación',
      '12. Registros y documentación',
    ];
    const positions = order.map((t) => html.indexOf(t));
    expect(positions.every((p) => p >= 0)).toBe(true);
    for (let i = 1; i < positions.length; i += 1)
      expect(positions[i]).toBeGreaterThan(positions[i - 1]!);
  });

  it('el paso 5 (Confirmación in situ) es una sección propia; sin «Mapa de proceso» ni SIPOC', () => {
    const html = renderHaccpPlanReportHtml(baseData());
    expect(html).toContain('4.1 Diagrama de flujo');
    expect(html).toContain('4.2 Descripción de las etapas');
    expect(html).toContain('5. Confirmación in situ del diagrama de flujo');
    expect(html).not.toContain('Mapa de proceso');
    expect(html).not.toContain('SIPOC');
  });

  it('headings semánticos: h1 del título, h2 por paso', () => {
    const html = renderHaccpPlanReportHtml(baseData());
    expect(html).toContain('<h1 class="doc-render__title">Plan HACCP para huevo fresco</h1>');
    expect(html).toContain('<h2>9. Sistema de monitoreo</h2>');
    expect(html).toContain('<h2>7. Determinación de PCC — Salmonella spp.</h2>');
  });
});

describe('renderHaccpPlanReportHtml — árbol P1-P8 desde snapshot', () => {
  it('imprime pregunta+respuesta+camino+resultado usando el questionText guardado', () => {
    const html = renderHaccpPlanReportHtml(baseData());
    expect(html).toContain(
      '¿El grado de control aplicado a esta medida es suficientemente riguroso?',
    );
    expect(html).toContain('P1 · Sí → P2 · Sí → P6 · No → P7 · Sí → P8 · No');
    expect(html).toContain('⇒ PPRO (prerrequisito operativo)');
    expect(html).toContain('Metodología iso22000-p1p8 v1');
  });

  it('SNAPSHOT histórico: usa el texto de ESA evaluación, no un texto vigente distinto', () => {
    const data = baseData();
    data.assessments[0]!.path[0] = {
      questionId: 'P1',
      questionText: 'TEXTO HISTÓRICO ORIGINAL P1',
      answer: 'yes',
      answerLabel: 'Sí',
    };
    const html = renderHaccpPlanReportHtml(data);
    expect(html).toContain('TEXTO HISTÓRICO ORIGINAL P1');
    expect(html).not.toContain(
      '¿El grado de control aplicado a esta medida es suficientemente riguroso?',
    );
  });

  it('controlled_elsewhere → «Controlado en otra etapa» + justificación, sin plan de monitoreo', () => {
    const data = baseData();
    data.assessments = [
      {
        ...data.assessments[0]!,
        classification: 'controlled_elsewhere',
        classificationLabel: 'Controlado en otra etapa',
        justification: 'Se controla en la etapa de pasteurización.',
        plan: null,
        path: [
          { questionId: 'P1', questionText: 'P1?', answer: 'yes', answerLabel: 'Sí' },
          { questionId: 'P2', questionText: 'P2?', answer: 'no', answerLabel: 'No' },
          { questionId: 'P3', questionText: 'P3?', answer: 'yes', answerLabel: 'Sí' },
        ],
      },
    ];
    const html = renderHaccpPlanReportHtml(data);
    expect(html).toContain('Controlado en otra etapa');
    expect(html).toContain('Se controla en la etapa de pasteurización.');
  });
});

describe('renderHaccpPlanReportHtml — acciones correctivas y estados vacíos', () => {
  it('separa corrección, disposición y acción correctiva (no las fusiona)', () => {
    const html = renderHaccpPlanReportHtml(baseData());
    expect(html).toContain('Corrección inmediata');
    expect(html).toContain('Disposición del producto/material');
    expect(html).toContain('Acción correctiva');
    expect(html).toContain('Retener lote');
    expect(html).toContain('Segregar y evaluar');
    expect(html).toContain('Notificar al proveedor');
  });

  it('usa estados vacíos semánticos, no «—» por doquier ni datos inventados', () => {
    const data = baseData();
    data.intendedUse.usageConditions = null; // campo vacío → «Sin información registrada.»
    const html = renderHaccpPlanReportHtml(data);
    expect(html).toContain('Sin información registrada.');
    // Límite crítico ausente en un PPRO/PCC → «Pendiente de definir.» (no inventar)
    data.assessments[0]!.classification = 'pcc';
    data.assessments[0]!.plan!.criticalLimit = null;
    const html2 = renderHaccpPlanReportHtml(data);
    expect(html2).toContain('Pendiente de definir.');
  });

  it('marca de agua: borrador y obsoleto; publicada vigente sin marca', () => {
    expect(renderHaccpPlanReportHtml(baseData({ watermark: 'draft' }))).toContain(
      'BORRADOR — NO CONTROLADO',
    );
    expect(renderHaccpPlanReportHtml(baseData({ watermark: 'obsolete' }))).toContain(
      'DOCUMENTO OBSOLETO',
    );
    expect(renderHaccpPlanReportHtml(baseData({ watermark: null }))).not.toContain(
      'doc-copy__watermark',
    );
  });

  it('sin UUID crudos en la salida', () => {
    const html = renderHaccpPlanReportHtml(baseData());
    expect(html).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  });
});

describe('computeHaccpReadiness — 12 pasos, estado real', () => {
  it('plan completo → pasos clave completos', () => {
    const r = computeHaccpReadiness(baseData());
    expect(r).toHaveLength(12);
    expect(r.map((s) => s.step)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(r[0]!.status).toBe('complete'); // equipo con líder
    expect(r[4]!.status).toBe('complete'); // confirmación in situ
    expect(r[6]!.status).toBe('complete'); // PCC evaluados
  });

  it('no maquilla: refleja pendientes reales', () => {
    const data = baseData();
    data.team = [{ ...data.team[0]!, isLeader: false }]; // sin líder
    data.onsite.confirmed = false; // in situ pendiente
    data.intendedUse = {
      intendedUse: null,
      intendedConsumer: null,
      sensitiveGroups: null,
      usageConditions: null,
      distributionConditions: null,
      preparationOrHandling: null,
      misuseConsiderations: null,
      otherIntendedUseNotes: null,
    }; // uso previsto sin datos → pending
    data.totals.reviewRequired = 1;
    data.assessments[0]!.needsReview = true;
    const r = computeHaccpReadiness(data);
    expect(r[0]!.status).toBe('partial'); // falta líder
    expect(r[2]!.status).toBe('pending'); // uso previsto sin datos
    expect(r[4]!.status).toBe('pending'); // confirmación in situ pendiente
    expect(r[6]!.status).toBe('review_required'); // PCC con revisión
    expect(READINESS_STATUS_LABEL[r[6]!.status]).toBe('Revisión requerida');
  });
});

/**
 * FIXTURES CONCEPTUALES (AUDIT-001).
 *
 * Configuraciones de scoring de ejemplo y un Framework Package de MUESTRA. Viven
 * como fixtures/configuración, NO como reglas globales del motor. El contenido del
 * package es PARÁFRASIS técnica breve (2–4 requisitos), nunca el texto normativo
 * oficial de ninguna norma (ver §29 del encargo: copyright / fuente).
 *
 * Esto NO es el catálogo ISO 9001 completo: sólo demuestra validación de packages
 * y scoring. El catálogo real es AUDIT-004.
 */

import { type ScoringConfig } from './scoring';
import { type FrameworkPackage } from './framework-package';

/**
 * Scoring "tipo ISO" sobre los resultados del checklist existente
 * (`CHECKLIST_RESULTS`): conforme=1, parcial=0.5, no conforme=0, no aplica excluido,
 * no evaluado / evidencia insuficiente / verificación en campo = pendientes.
 * Bandas de riesgo alineadas con el motor de diagnósticos (90/75/50).
 */
export const ISO_LIKE_CHECKLIST_SCORING: ScoringConfig = {
  method: 'weighted_status',
  statuses: {
    conforme: { kind: 'scored', fraction: 1 },
    parcial: { kind: 'scored', fraction: 0.5 },
    no_conforme: { kind: 'scored', fraction: 0 },
    no_aplica: { kind: 'excluded' },
    no_evaluado: { kind: 'pending' },
    evidencia_insuficiente: { kind: 'pending' },
    verificacion_campo: { kind: 'pending' },
  },
  riskBands: { low: 90, moderate: 75, high: 50 },
  criticalRaisesRiskBelow: 1,
};

/** Scoring binario de ejemplo (aprobado/reprobado) con umbral del 80 %. */
export const PASS_FAIL_SCORING: ScoringConfig = {
  method: 'pass_fail',
  statuses: {
    conforme: { kind: 'scored', fraction: 1 },
    no_conforme: { kind: 'scored', fraction: 0 },
    no_aplica: { kind: 'excluded' },
    no_evaluado: { kind: 'pending' },
  },
  passThreshold: 80,
};

/**
 * Package de muestra tipo ISO 9001 (PARÁFRASIS, no oficial). Dos secciones y tres
 * requisitos, para demostrar validación y scoring de extremo a extremo.
 */
export const SAMPLE_ISO9001_LIKE_PACKAGE: FrameworkPackage = {
  framework: {
    code: 'ISO9001-LIKE',
    name: 'Sistema de gestión de la calidad (muestra, no oficial)',
    publisher: 'Muestra interna',
    category: 'quality',
    description:
      'Paquete de demostración con requisitos PARAFRASEADOS para probar el Audit Engine. No reproduce el texto oficial de ninguna norma.',
  },
  version: {
    versionLabel: 'muestra-2015',
    edition: 'Demostración',
    effectiveDate: '2015-09-15',
    status: 'published',
    sourceReference: 'Paráfrasis técnica interna; contenido ilustrativo.',
  },
  scoring: ISO_LIKE_CHECKLIST_SCORING,
  sections: [
    { logicalId: 'sec-liderazgo', code: '5', title: 'Liderazgo', position: 1 },
    { logicalId: 'sec-operacion', code: '8', title: 'Operación', position: 2 },
  ],
  requirements: [
    {
      logicalId: 'req-5-1',
      sectionLogicalId: 'sec-liderazgo',
      code: '5.1',
      title: 'Compromiso de la dirección',
      position: 1,
      summary:
        'La alta dirección demuestra liderazgo y compromiso respecto al sistema de gestión de la calidad.',
      auditGuidance:
        'Verificar participación de la dirección en revisiones y asignación de recursos.',
      expectedEvidence: 'Actas de revisión por la dirección; política de calidad comunicada.',
      auditQuestions: [
        '¿Cómo demuestra la dirección su compromiso con el sistema?',
        '¿Qué recursos ha asignado y cómo se da seguimiento?',
      ],
      commonGaps: [
        'Política sin comunicar',
        'Revisiones por la dirección sin seguimiento de acuerdos',
      ],
      critical: true,
    },
    {
      logicalId: 'req-8-4',
      sectionLogicalId: 'sec-operacion',
      code: '8.4',
      title: 'Control de proveedores externos',
      position: 2,
      summary: 'Se controlan los procesos, productos y servicios suministrados externamente.',
      expectedEvidence: 'Criterios de evaluación de proveedores; registros de reevaluación.',
      auditQuestions: ['¿Cómo se evalúan y reevalúan los proveedores críticos?'],
      possibleNonconformities: ['Proveedor crítico sin evaluación vigente'],
    },
    {
      logicalId: 'req-8-5',
      sectionLogicalId: 'sec-operacion',
      code: '8.5',
      title: 'Producción y provisión del servicio bajo condiciones controladas',
      position: 3,
      summary:
        'La producción y la prestación del servicio se realizan bajo condiciones controladas.',
      expectedEvidence:
        'Instructivos vigentes en el punto de uso; registros de control de proceso.',
    },
  ],
  questions: [
    {
      logicalId: 'q-5-1-a',
      requirementLogicalId: 'req-5-1',
      code: '5.1.a',
      prompt: '¿Existe evidencia de revisión por la dirección en el último periodo?',
      questionType: 'single_choice',
      position: 1,
      options: [
        { code: 'si', label: 'Sí, con acuerdos y seguimiento', scoreFraction: 1, position: 1 },
        { code: 'parcial', label: 'Sí, pero sin seguimiento', scoreFraction: 0.5, position: 2 },
        { code: 'no', label: 'No', scoreFraction: 0, position: 3 },
      ],
    },
  ],
  transitionMappings: [
    {
      sourceVersionLabel: 'muestra-2008',
      targetVersionLabel: 'muestra-2015',
      entries: [
        {
          changeType: 'modified',
          sourceRequirementLogicalId: 'req-5-1-old',
          targetRequirementLogicalId: 'req-5-1',
          description: 'Mayor énfasis en liderazgo y compromiso de la dirección.',
          impact: 'medium',
          recommendedAction: 'Revisar evidencia de participación de la dirección.',
          confidence: 'reviewed',
        },
        {
          changeType: 'added',
          targetRequirementLogicalId: 'req-8-4',
          description: 'Control explícito de proveedores externos.',
          impact: 'high',
          confidence: 'reviewed',
        },
      ],
    },
  ],
};

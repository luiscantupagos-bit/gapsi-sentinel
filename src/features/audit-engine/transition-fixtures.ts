/**
 * AUDIT-008 — FIXTURES de transición (dataset de REFERENCIA / demostración).
 *
 * ⚠️ NO es contenido normativo oficial. Es un marco de DEMOSTRACIÓN con dos
 * ediciones (rev-2015 → rev-2026) para ejercitar el motor de comparación y la UI
 * de principio a fin, y mapeos curados de ejemplo claramente marcados con
 * `confidence` (draft = no verificado, reviewed = reportado, confirmed = confirmado).
 *
 * NO construimos aquí ISO 9001:2026 ni ningún package normativo real (§20/§42):
 * sólo un dataset ilustrativo pequeño. Los mapeos curados aportan la metadata
 * normativa (descripción/impacto/acción/fuente) y las cardinalidades N:1 / 1:N que
 * no se pueden inferir estructuralmente; lo demás lo infiere el motor por `code`.
 */
import { type FrameworkPackage } from './framework-package';
import { ISO_LIKE_CHECKLIST_SCORING } from './fixtures';
import { type RequirementTransition } from './version-comparison';

/** Código del marco de demostración de transición (no es una norma real). */
export const DEMO_TRANSITION_FRAMEWORK_CODE = 'DEMO-TRANSITION';

const DEMO_FRAMEWORK_META = {
  code: DEMO_TRANSITION_FRAMEWORK_CODE,
  name: 'Marco de demostración de transición (no oficial)',
  publisher: 'Muestra interna',
  category: 'quality',
  description:
    'Marco ILUSTRATIVO con dos ediciones para demostrar la comparación de versiones. No reproduce ninguna norma real.',
} as const;

/** Edición de origen (rev-2015). */
export const DEMO_TRANSITION_V1_PACKAGE: FrameworkPackage = {
  framework: DEMO_FRAMEWORK_META,
  version: {
    versionLabel: 'rev-2015',
    edition: 'Demostración 2015',
    effectiveDate: '2015-09-15',
    status: 'published',
    sourceReference: 'Dataset ilustrativo interno.',
  },
  scoring: ISO_LIKE_CHECKLIST_SCORING,
  sections: [
    { logicalId: 'sec-contexto', code: '4', title: 'Contexto', position: 1 },
    { logicalId: 'sec-liderazgo', code: '5', title: 'Liderazgo', position: 2 },
    { logicalId: 'sec-planificacion', code: '6', title: 'Planificación', position: 3 },
    { logicalId: 'sec-apoyo', code: '7', title: 'Apoyo', position: 4 },
    { logicalId: 'sec-operacion', code: '8', title: 'Operación', position: 5 },
  ],
  requirements: [
    {
      logicalId: 'r-4-1',
      sectionLogicalId: 'sec-contexto',
      code: '4.1',
      title: 'Comprensión de la organización y su contexto',
      position: 1,
      summary: 'Determinar cuestiones internas y externas pertinentes.',
    },
    {
      logicalId: 'r-5-1',
      sectionLogicalId: 'sec-liderazgo',
      code: '5.1',
      title: 'Liderazgo',
      position: 2,
      summary: 'La dirección demuestra liderazgo respecto al sistema de gestión.',
      critical: true,
    },
    {
      logicalId: 'r-6-1',
      sectionLogicalId: 'sec-planificacion',
      code: '6.1',
      title: 'Acciones para abordar riesgos y oportunidades',
      position: 3,
      summary: 'Planificar acciones ante riesgos y oportunidades en un solo requisito.',
    },
    {
      logicalId: 'r-7-5',
      sectionLogicalId: 'sec-apoyo',
      code: '7.5',
      title: 'Información documentada',
      position: 4,
      summary: 'Controlar la información documentada requerida por el sistema.',
    },
    {
      logicalId: 'r-8-4',
      sectionLogicalId: 'sec-operacion',
      code: '8.4',
      title: 'Control de proveedores externos',
      position: 5,
      summary: 'Controlar procesos, productos y servicios suministrados externamente.',
    },
  ],
};

/** Edición de destino (rev-2026): renumera, divide, agrega, modifica y retira. */
export const DEMO_TRANSITION_V2_PACKAGE: FrameworkPackage = {
  framework: DEMO_FRAMEWORK_META,
  version: {
    versionLabel: 'rev-2026',
    edition: 'Demostración 2026',
    effectiveDate: '2026-09-15',
    status: 'published',
    sourceReference: 'Dataset ilustrativo interno.',
  },
  scoring: ISO_LIKE_CHECKLIST_SCORING,
  sections: [
    { logicalId: 'sec-contexto', code: '4', title: 'Contexto', position: 1 },
    { logicalId: 'sec-liderazgo', code: '5', title: 'Liderazgo', position: 2 },
    { logicalId: 'sec-planificacion', code: '6', title: 'Planificación', position: 3 },
    { logicalId: 'sec-apoyo', code: '7', title: 'Apoyo', position: 4 },
    { logicalId: 'sec-desempeno', code: '9', title: 'Evaluación del desempeño', position: 5 },
  ],
  requirements: [
    {
      logicalId: 'r-4-1',
      sectionLogicalId: 'sec-contexto',
      code: '4.1',
      title: 'Comprensión de la organización y su contexto',
      position: 1,
      summary: 'Determinar cuestiones internas y externas pertinentes.',
    },
    {
      logicalId: 'r-5-1',
      sectionLogicalId: 'sec-liderazgo',
      code: '5.1',
      title: 'Liderazgo y compromiso',
      position: 2,
      summary: 'La dirección demuestra liderazgo y compromiso con enfoque al cliente.',
      critical: true,
    },
    {
      logicalId: 'r-6-1',
      sectionLogicalId: 'sec-planificacion',
      code: '6.1',
      title: 'Acciones para abordar riesgos',
      position: 3,
      summary: 'Planificar acciones ante riesgos.',
    },
    {
      logicalId: 'r-6-2',
      sectionLogicalId: 'sec-planificacion',
      code: '6.2',
      title: 'Acciones para abordar oportunidades',
      position: 4,
      summary: 'Planificar acciones ante oportunidades, separadas de los riesgos.',
    },
    {
      logicalId: 'r-7-4',
      sectionLogicalId: 'sec-apoyo',
      code: '7.4',
      title: 'Información documentada',
      position: 5,
      summary: 'Controlar la información documentada requerida por el sistema.',
    },
    {
      logicalId: 'r-9-4',
      sectionLogicalId: 'sec-desempeno',
      code: '9.4',
      title: 'Clima organizacional',
      position: 6,
      summary: 'Nuevo requisito de evaluación del clima organizacional.',
    },
  ],
};

/** Registro de mapeos curados por (marco, versión origen, versión destino). */
export interface TransitionFixture {
  readonly frameworkCode: string;
  readonly sourceVersionLabel: string;
  readonly targetVersionLabel: string;
  readonly mappings: readonly RequirementTransition[];
}

/**
 * Mapeos curados de ejemplo para la transición de demostración. Marcados con
 * `confidence`: no se presenta como hecho un cambio no confirmado (§7). Lo no
 * incluido aquí (4.1) lo infiere el motor estructuralmente como «unchanged».
 */
export const TRANSITION_MAPPING_FIXTURES: readonly TransitionFixture[] = [
  {
    frameworkCode: DEMO_TRANSITION_FRAMEWORK_CODE,
    sourceVersionLabel: 'rev-2015',
    targetVersionLabel: 'rev-2026',
    mappings: [
      {
        changeType: 'modified',
        sourceCodes: ['5.1'],
        targetCodes: ['5.1'],
        description: 'Se refuerza el compromiso de la dirección y el enfoque al cliente.',
        impact: 'medium',
        recommendedAction: 'Revisar evidencia de liderazgo y comunicación de la política.',
        confidence: 'confirmed',
        source: 'Dataset ilustrativo interno (demostración).',
      },
      {
        changeType: 'split',
        sourceCodes: ['6.1'],
        targetCodes: ['6.1', '6.2'],
        description: 'Riesgos y oportunidades se separan en dos requisitos.',
        impact: 'high',
        recommendedAction: 'Separar la planificación de riesgos y de oportunidades.',
        confidence: 'reviewed',
        source: 'Dataset ilustrativo interno (demostración).',
      },
      {
        changeType: 'renumbered',
        sourceCodes: ['7.5'],
        targetCodes: ['7.4'],
        description: 'La información documentada se renumera de 7.5 a 7.4.',
        impact: 'low',
        recommendedAction: 'Actualizar referencias cruzadas al nuevo número de cláusula.',
        confidence: 'confirmed',
        source: 'Dataset ilustrativo interno (demostración).',
      },
      {
        changeType: 'removed',
        sourceCodes: ['8.4'],
        description:
          'El control de proveedores externos se retira de esta edición de demostración.',
        impact: 'medium',
        recommendedAction: 'Confirmar si el control de proveedores migra a otro requisito.',
        confidence: 'reviewed',
        source: 'Dataset ilustrativo interno (demostración).',
      },
      {
        changeType: 'added',
        targetCodes: ['9.4'],
        description: 'Nuevo requisito de clima organizacional.',
        impact: 'medium',
        recommendedAction: 'Definir método de evaluación del clima organizacional.',
        confidence: 'draft',
        source: 'Dataset ilustrativo interno (demostración).',
      },
    ],
  },
];

/** Devuelve los mapeos curados para un par (marco, origen→destino), o `[]`. */
export function findTransitionMappings(
  frameworkCode: string | null,
  sourceVersionLabel: string | null,
  targetVersionLabel: string | null,
): readonly RequirementTransition[] {
  if (!frameworkCode || !sourceVersionLabel || !targetVersionLabel) return [];
  const hit = TRANSITION_MAPPING_FIXTURES.find(
    (f) =>
      f.frameworkCode === frameworkCode &&
      f.sourceVersionLabel === sourceVersionLabel &&
      f.targetVersionLabel === targetVersionLabel,
  );
  return hit?.mappings ?? [];
}

/**
 * Datos semilla mínimos de DESARROLLO para GAPSI Sentinel (TASK-002 / TASK-003).
 *
 * Contenido: 2 organizaciones, 2 usuarios, membresías, 1 sitio por organización,
 * 1 marco maestro (GAPSI) publicado, 1 copia privada de plantilla publicada con
 * 2 secciones / 4 requisitos / 9 preguntas (yes_no, selección única, texto; 2
 * críticas; 1 admite "No aplica"), y 1 diagnóstico de ejemplo con algunas
 * respuestas (progreso parcial para la demo).
 *
 * Idempotente y con recuperación: cada bloque solo inserta lo que falta; puede
 * ejecutarse sobre una base con datos parciales sin borrar nada. Para una
 * recarga limpia usa `npm run db:reset:local`.
 *
 * No usa datos personales reales.
 */
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'node:crypto';
// Imports RELATIVOS (tsx no resuelve el alias '@/'); estas rutas no usan alias.
import {
  CONTENT_SCHEMA_VERSION,
  contentChecksum,
  renderContentHtml,
  sanitizeContent,
} from '../src/features/documents/content-schema';
import {
  DEFAULT_PAGE_CONFIG,
  getTemplate,
  sanitizePageConfig,
} from '../src/features/documents/templates';
import {
  STRUCTURED_SCHEMA_VERSION,
  sanitizeStructuredContent,
  type StructuredContent,
} from '../src/features/documents/structured-content';
import { structuredChecksum } from '../src/features/documents/structured-checksum';
import { renderStructuredHtml } from '../src/features/documents/structured-render';
import { INITIAL_VERSION_LABEL } from '../src/features/documents/versioning';
import { getTemplateDefinition } from '../src/features/documents/template-registry';
import { VERSIONED_PROCEDURES, addYear, seqFromCode } from './versioned-procedures';
import { labelOf, DOCUMENT_TYPES } from '../src/features/documents/catalog';
import { deviationPercentFormula } from '../src/features/studies/formula';
// DOC-003: activa el Programa oficial de ejemplo (ocurrencias + tareas nativas).
import { activateProgram } from '../src/server/programs';
// AUDIT-004: catálogo maestro ISO 9001:2015 (primer Framework Package real).
import { importFrameworkPackage } from '../src/server/framework-import';
import {
  ISO_9001_2015_PACKAGE,
  ISO_9001_2015_SOURCE_METADATA,
} from '../src/framework-packages/iso9001';
import {
  DEMO_TRANSITION_V1_PACKAGE,
  DEMO_TRANSITION_V2_PACKAGE,
} from '../src/features/audit-engine';

const prisma = new PrismaClient();

// UUID fijos para reproducibilidad.
const ORG_A = '00000000-0000-4000-8000-0000000000a0';
const ORG_B = '00000000-0000-4000-8000-0000000000b0';
const USER_A = '00000000-0000-4000-8000-0000000000a1';
const USER_B = '00000000-0000-4000-8000-0000000000b1';
const SITE_A = '00000000-0000-4000-8000-0000000000a2';
const SITE_B = '00000000-0000-4000-8000-0000000000b2';

// Catálogo maestro (GAPSI). Sufijo hex `fa` (antes `ma`: `m` no es hexadecimal).
const MASTER_FW = '00000000-0000-4000-8000-00000000fa00';
const MASTER_VER = '00000000-0000-4000-8000-00000000fa01';

// Copia privada de la organización A. Sufijo hex `ea` (antes `pa`: `p` no es hexadecimal).
const PRIV_FW_A = '00000000-0000-4000-8000-0000000ea000';
const PRIV_VER_A = '00000000-0000-4000-8000-0000000ea001';

const DIAG_A = '00000000-0000-4000-8000-0000000da001';

// Usuario evaluador de ORG_A (revisor/aprobador/lector de la demo de control).
const USER_C = '00000000-0000-4000-8000-0000000000a3';

// --- Definición family-agnóstica de la plantilla de ejemplo -------------------

type QType = 'yes_no' | 'single_choice' | 'text';
interface OptDef {
  code: string;
  label: string;
  score: number;
}
interface QDef {
  code: string;
  prompt: string;
  type: QType;
  weight: number;
  critical?: boolean;
  na?: boolean;
  options?: OptDef[];
}
interface RDef {
  code: string;
  title: string;
  critical?: boolean;
  questions: QDef[];
}
interface SDef {
  code: string;
  title: string;
  requirements: RDef[];
}

const YES_NO: OptDef[] = [
  { code: 'YES', label: 'Sí', score: 1 },
  { code: 'NO', label: 'No', score: 0 },
];

const TEMPLATE: SDef[] = [
  {
    code: 'S1',
    title: 'Control de peligros',
    requirements: [
      {
        code: 'R1',
        title: 'PCC monitoreado',
        critical: true,
        questions: [
          {
            code: 'Q1',
            prompt: '¿Existe monitoreo de cada PCC?',
            type: 'yes_no',
            weight: 1,
            critical: true,
            options: YES_NO,
          },
          {
            code: 'Q2',
            prompt: '¿Frecuencia de verificación de los PCC?',
            type: 'single_choice',
            weight: 2,
            options: [
              { code: 'ADEQUATE', label: 'Adecuada', score: 1 },
              { code: 'PARTIAL', label: 'Parcial', score: 0.5 },
              { code: 'NONE', label: 'Inexistente', score: 0 },
            ],
          },
          {
            code: 'Q3',
            prompt: 'Describa el método de monitoreo (observación).',
            type: 'text',
            weight: 1,
          },
        ],
      },
      {
        code: 'R2',
        title: 'Límites críticos definidos',
        critical: true,
        questions: [
          {
            code: 'Q4',
            prompt: '¿Se definieron límites críticos para cada PCC?',
            type: 'yes_no',
            weight: 1,
            critical: true,
            options: YES_NO,
          },
          {
            code: 'Q5',
            prompt: '¿Aplica un control específico de alérgenos?',
            type: 'yes_no',
            weight: 1,
            na: true,
            options: YES_NO,
          },
        ],
      },
    ],
  },
  {
    code: 'S2',
    title: 'Prerrequisitos',
    requirements: [
      {
        code: 'R3',
        title: 'Higiene del personal',
        questions: [
          {
            code: 'Q6',
            prompt: '¿Existe un programa de higiene del personal?',
            type: 'yes_no',
            weight: 1,
            options: YES_NO,
          },
          {
            code: 'Q7',
            prompt: '¿Nivel de capacitación del personal?',
            type: 'single_choice',
            weight: 1,
            options: [
              { code: 'HIGH', label: 'Alto', score: 1 },
              { code: 'MEDIUM', label: 'Medio', score: 0.5 },
              { code: 'LOW', label: 'Bajo', score: 0 },
            ],
          },
        ],
      },
      {
        code: 'R4',
        title: 'Control de proveedores',
        questions: [
          {
            code: 'Q8',
            prompt: '¿Se evalúan y aprueban los proveedores?',
            type: 'yes_no',
            weight: 1,
            options: YES_NO,
          },
          {
            code: 'Q9',
            prompt: 'Comentarios sobre proveedores (observación).',
            type: 'text',
            weight: 1,
          },
        ],
      },
    ],
  },
];

/** UUID determinista por familia (`f` maestro, `e` privado) y tipo. */
function seedUuid(family: 'f' | 'e', type: '1' | '2' | '3' | '4', index: number): string {
  const suffix = '00000000' + family + type + index.toString(16).padStart(2, '0');
  return `00000000-0000-4000-8000-${suffix}`;
}

/** Inserta el contenido de una versión (en `draft`) de forma determinista. */
async function seedVersionContent(
  versionId: string,
  organizationId: string | null,
  family: 'f' | 'e',
): Promise<void> {
  let si = 0;
  let ri = 0;
  let qi = 0;
  let oi = 0;

  for (const s of TEMPLATE) {
    si += 1;
    const sectionId = seedUuid(family, '1', si);
    await prisma.templateSection.create({
      data: {
        id: sectionId,
        organizationId,
        templateVersionId: versionId,
        code: s.code,
        title: s.title,
        position: si,
      },
    });

    for (const r of s.requirements) {
      ri += 1;
      const requirementId = seedUuid(family, '2', ri);
      await prisma.templateRequirement.create({
        data: {
          id: requirementId,
          organizationId,
          templateVersionId: versionId,
          sectionId,
          code: r.code,
          title: r.title,
          isCritical: Boolean(r.critical),
          position: ri,
        },
      });

      for (const q of r.questions) {
        qi += 1;
        const questionId = seedUuid(family, '3', qi);
        await prisma.templateQuestion.create({
          data: {
            id: questionId,
            organizationId,
            templateVersionId: versionId,
            requirementId,
            code: q.code,
            prompt: q.prompt,
            questionType: q.type,
            weight: q.weight,
            isCritical: Boolean(q.critical),
            allowsNotApplicable: Boolean(q.na),
            isScored: q.type !== 'text',
            position: qi,
          },
        });

        let opos = 0;
        for (const o of q.options ?? []) {
          oi += 1;
          opos += 1;
          await prisma.templateAnswerOption.create({
            data: {
              id: seedUuid(family, '4', oi),
              organizationId,
              templateVersionId: versionId,
              questionId,
              code: o.code,
              label: o.label,
              scoreFraction: o.score,
              position: opos,
            },
          });
        }
      }
    }
  }
}

/** Crea el marco + versión + contenido y la publica, si el marco no existe aún. */
async function ensureTemplate(
  frameworkId: string,
  versionId: string,
  organizationId: string | null,
  family: 'f' | 'e',
  data: {
    scope: 'master' | 'organization';
    frameworkName: string;
    frameworkDescription: string;
    sourceMasterVersionId: string | null;
    contentHash: string;
    createdBy: string | null;
  },
): Promise<void> {
  if (await prisma.assessmentFramework.findUnique({ where: { id: frameworkId } })) return;

  await prisma.assessmentFramework.create({
    data: {
      id: frameworkId,
      scope: data.scope,
      organizationId,
      code: 'HACCP-INTERNAL',
      name: data.frameworkName,
      description: data.frameworkDescription,
      createdBy: data.createdBy,
    },
  });
  await prisma.templateVersion.create({
    data: {
      id: versionId,
      scope: data.scope,
      organizationId,
      frameworkId,
      sourceMasterVersionId: data.sourceMasterVersionId,
      versionNumber: 1,
      status: 'draft',
      createdBy: data.createdBy,
    },
  });
  await seedVersionContent(versionId, organizationId, family);
  await prisma.templateVersion.update({
    where: { id: versionId },
    data: { status: 'published', publishedAt: new Date(), contentHash: data.contentHash },
  });
}

async function seedDiagnostic(): Promise<void> {
  if (await prisma.diagnostic.findUnique({ where: { id: DIAG_A } })) return;

  await prisma.diagnostic.create({
    data: {
      id: DIAG_A,
      organizationId: ORG_A,
      siteId: SITE_A,
      templateVersionId: PRIV_VER_A,
      name: 'Diagnóstico inicial Planta Norte',
      responsibleUserId: USER_A,
      status: 'draft',
      createdBy: USER_A,
    },
  });
  await prisma.diagnosticStateHistory.create({
    data: {
      organizationId: ORG_A,
      diagnosticId: DIAG_A,
      fromStatus: null,
      toStatus: 'draft',
      changedBy: USER_A,
      note: 'Creación del diagnóstico.',
    },
  });

  // Respuestas parciales (progreso ~33 %): Q1=Sí, Q2=Parcial, Q6=Sí.
  const q1 = seedUuid('e', '3', 1);
  const q2 = seedUuid('e', '3', 2);
  const q6 = seedUuid('e', '3', 6);
  const optYesQ1 = await prisma.templateAnswerOption.findFirstOrThrow({
    where: { questionId: q1, code: 'YES' },
  });
  const optPartialQ2 = await prisma.templateAnswerOption.findFirstOrThrow({
    where: { questionId: q2, code: 'PARTIAL' },
  });
  const optYesQ6 = await prisma.templateAnswerOption.findFirstOrThrow({
    where: { questionId: q6, code: 'YES' },
  });

  await prisma.diagnosticAnswer.createMany({
    skipDuplicates: true,
    data: [
      {
        organizationId: ORG_A,
        diagnosticId: DIAG_A,
        questionId: q1,
        answerStatus: 'answered',
        selectedOptionId: optYesQ1.id,
        answeredBy: USER_A,
        answeredAt: new Date(),
      },
      {
        organizationId: ORG_A,
        diagnosticId: DIAG_A,
        questionId: q2,
        answerStatus: 'answered',
        selectedOptionId: optPartialQ2.id,
        answeredBy: USER_A,
        answeredAt: new Date(),
      },
      {
        organizationId: ORG_A,
        diagnosticId: DIAG_A,
        questionId: q6,
        answerStatus: 'answered',
        selectedOptionId: optYesQ6.id,
        answeredBy: USER_A,
        answeredAt: new Date(),
      },
    ],
  });
}

/** UUID determinista para documentos ('c') y versiones ('d') de demostración. */
function docUuid(kind: 'c' | 'd', n: number): string {
  return `00000000-0000-4000-8000-00000000d0${kind}${n.toString(16)}`;
}

interface DocDef {
  code: string;
  title: string;
  documentType: string;
  origin: string;
  status: string;
  issuedAt: string;
  nextReviewAt: string | null;
  description?: string;
}

// Documentos de demostración para ORG_A (sin archivos binarios).
const DEMO_DOCS: DocDef[] = [
  {
    code: 'POL-01',
    title: 'Política de inocuidad alimentaria',
    documentType: 'policy',
    origin: 'internal',
    status: 'effective',
    issuedAt: '2026-01-01',
    nextReviewAt: '2027-01-01',
    description: 'Compromiso de la dirección con la inocuidad (demo).',
  },
  {
    code: 'PRO-01',
    title: 'Procedimiento de limpieza y desinfección',
    documentType: 'procedure',
    origin: 'internal',
    status: 'effective',
    issuedAt: '2026-02-01',
    nextReviewAt: '2026-08-20',
  },
  {
    code: 'FOR-01',
    title: 'Formato de registro de temperatura',
    documentType: 'form',
    origin: 'internal',
    status: 'effective',
    issuedAt: '2026-03-01',
    nextReviewAt: '2027-03-01',
  },
  {
    code: 'EXT-01',
    title: 'NOM-251 (documento externo)',
    documentType: 'external',
    origin: 'external',
    status: 'effective',
    issuedAt: '2025-10-01',
    nextReviewAt: null,
    description: 'Referencia normativa externa (demo).',
  },
  {
    code: 'INS-01',
    title: 'Instructivo de calibración de termómetros',
    documentType: 'instruction',
    origin: 'internal',
    status: 'in_review',
    issuedAt: '2026-06-01',
    nextReviewAt: '2026-08-12',
  },
  {
    code: 'MAN-01',
    title: 'Manual HACCP (edición anterior)',
    documentType: 'manual',
    origin: 'internal',
    status: 'obsolete',
    issuedAt: '2024-01-01',
    nextReviewAt: '2025-01-01',
    description: 'Versión obsoleta conservada (demo).',
  },
];

async function seedDocuments(): Promise<void> {
  if (await prisma.document.findUnique({ where: { id: docUuid('c', 1) } })) return;

  for (let i = 0; i < DEMO_DOCS.length; i += 1) {
    const d = DEMO_DOCS[i]!;
    const documentId = docUuid('c', i + 1);
    const versionId = docUuid('d', i + 1);
    await prisma.document.create({
      data: {
        id: documentId,
        organizationId: ORG_A,
        code: d.code,
        title: d.title,
        description: d.description ?? null,
        documentType: d.documentType,
        origin: d.origin,
        status: d.status,
        confidentiality: 'internal',
        currentVersionLabel: 'v1',
        siteId: SITE_A,
        responsibleUserId: USER_A,
        issuedAt: new Date(`${d.issuedAt}T00:00:00.000Z`),
        nextReviewAt: d.nextReviewAt ? new Date(`${d.nextReviewAt}T00:00:00.000Z`) : null,
        createdBy: USER_A,
      },
    });
    await prisma.documentVersion.create({
      data: {
        id: versionId,
        organizationId: ORG_A,
        documentId,
        label: 'v1',
        status: d.status === 'effective' ? 'published' : 'draft',
        isCurrent: true,
        author: USER_A,
        publishedAt: d.status === 'effective' ? new Date(`${d.issuedAt}T00:00:00.000Z`) : null,
      },
    });
    await prisma.documentHistory.create({
      data: { organizationId: ORG_A, documentId, action: 'document.created', actorUserId: USER_A },
    });
  }
}

/** UUID determinista para documentos del editor. */
function edUuid(kind: 'c' | 'd', n: number): string {
  return `00000000-0000-4000-8000-00000000d1${kind}${n.toString(16)}`;
}

interface EdDocDef {
  code: string;
  title: string;
  templateKey: string;
  documentType: string;
  versions: { label: string; status: string; current: boolean }[];
}

const EDITOR_DOCS: EdDocDef[] = [
  {
    code: 'PRO-SEN-01',
    title: 'Procedimiento de recepción de materia prima',
    templateKey: 'procedure',
    documentType: 'procedure',
    versions: [
      { label: 'v1', status: 'published', current: false },
      { label: 'v2', status: 'draft', current: true },
    ],
  },
  {
    code: 'POL-SEN-01',
    title: 'Política de calidad (creada en Sentinel)',
    templateKey: 'policy',
    documentType: 'policy',
    versions: [{ label: 'v1', status: 'draft', current: true }],
  },
  {
    code: 'FOR-SEN-01',
    title: 'Formato de control de temperatura',
    templateKey: 'form',
    documentType: 'form',
    versions: [{ label: 'v1', status: 'draft', current: true }],
  },
];

async function seedEditorDocuments(): Promise<void> {
  if (await prisma.document.findUnique({ where: { id: edUuid('c', 1) } })) return;

  let vi = 0;
  for (let i = 0; i < EDITOR_DOCS.length; i += 1) {
    const d = EDITOR_DOCS[i]!;
    const documentId = edUuid('c', i + 1);
    const template = getTemplate(d.templateKey)!;
    const content = sanitizeContent(template.build());
    const html = renderContentHtml(content);
    const checksum = contentChecksum(content);
    const pageConfig = sanitizePageConfig({
      ...DEFAULT_PAGE_CONFIG,
      cover: { enabled: template.cover },
    });

    const currentLabel = d.versions.find((v) => v.current)?.label ?? d.versions[0]!.label;
    await prisma.document.create({
      data: {
        id: documentId,
        organizationId: ORG_A,
        code: d.code,
        title: d.title,
        documentType: d.documentType,
        origin: 'internal',
        status: 'draft',
        confidentiality: 'internal',
        currentVersionLabel: currentLabel,
        siteId: SITE_A,
        responsibleUserId: USER_A,
        createdBy: USER_A,
      },
    });
    for (const v of d.versions) {
      vi += 1;
      await prisma.documentVersion.create({
        data: {
          id: edUuid('d', vi),
          organizationId: ORG_A,
          documentId,
          label: v.label,
          status: v.status,
          isCurrent: v.current,
          author: USER_A,
          updatedBy: USER_A,
          templateKey: template.key,
          contentSchemaVersion: CONTENT_SCHEMA_VERSION,
          contentJson: content as unknown as object,
          contentHtml: html,
          contentChecksum: checksum,
          pageConfig: pageConfig as unknown as object,
          publishedAt: v.status === 'published' ? new Date('2026-06-01T00:00:00.000Z') : null,
        },
      });
    }
    await prisma.documentHistory.create({
      data: { organizationId: ORG_A, documentId, action: 'document.created', actorUserId: USER_A },
    });
  }
}

/** UUID determinista para la demo de documentos estructurados (DOC-001, sufijo `d2`). */
function stUuid(kind: 'c' | 'd', n: number): string {
  return `00000000-0000-4000-8000-00000000d2${kind}${n.toString(16)}`;
}

/** Áreas cortas de demostración (catálogo de calidad, reutilizado por DOC-001 §6). */
const DEMO_AREAS: { code: string; name: string }[] = [
  { code: 'CA', name: 'Calidad' },
  { code: 'PR', name: 'Producción' },
  { code: 'RH', name: 'Recursos Humanos' },
  { code: 'MT', name: 'Mantenimiento' },
  { code: 'DG', name: 'Dirección General' },
];

interface StructuredDemo {
  n: number;
  code: string;
  title: string;
  documentType: string;
  areaCode: string;
  areaName: string;
  published?: boolean;
  content: {
    fields: Record<string, string>;
    repeatables: Record<string, Record<string, string>[]>;
  };
  /** DOC-003: bloque ejecutable (solo Programas). Se activa al sembrar publicado. */
  program?: object;
}

// DOC-003: IDs de actividad estables del Programa oficial de ejemplo (PG-CA-001).
const ACT_AUDIT = '00000000-0000-4000-8000-0000000a0001';
const ACT_REVIEW = '00000000-0000-4000-8000-0000000a0002';
const ACT_ANNUAL = '00000000-0000-4000-8000-0000000a0003';

const STRUCTURED_DOCS: StructuredDemo[] = [
  {
    n: 1,
    code: 'PR-CA-001',
    title: 'Control de producto no conforme',
    documentType: 'procedure',
    areaCode: 'CA',
    areaName: 'Calidad',
    // DOC-002: borrador para portar la referencia @ y el formato emitido // del seed.
    published: false,
    content: {
      fields: {
        objetivo:
          'Establecer el método para identificar, segregar y disponer del producto no conforme, evitando su uso o entrega no intencional.',
        alcance:
          'Aplica a todo producto no conforme detectado en recepción, proceso y producto terminado.',
      },
      repeatables: {
        responsibilities: [
          {
            responsable: 'Jefe de Calidad',
            responsabilidad: 'Autorizar la disposición final del producto no conforme.',
          },
          {
            responsable: 'Supervisor de Producción',
            responsabilidad: 'Detener el proceso y notificar a Calidad ante una no conformidad.',
          },
        ],
        activities: [
          {
            nombre: 'Identificación',
            descripcion: 'Detectar y etiquetar el producto no conforme.',
            responsable: 'Operador',
            evidencia: 'Etiqueta de retención',
          },
          {
            nombre: 'Segregación',
            descripcion: 'Trasladar el producto al área de retención para evitar su uso.',
            responsable: 'Supervisor de Producción',
          },
          {
            nombre: 'Disposición',
            descripcion: 'Decidir reproceso, concesión o rechazo y registrar la decisión.',
            responsable: 'Jefe de Calidad',
            evidencia: 'Registro de disposición',
          },
        ],
      },
    },
  },
  {
    // DOC-003: Programa EJECUTABLE oficial de ejemplo. Publicado → al sembrar genera
    // ocurrencias + tareas nativas y su vista de Ejecución queda poblada.
    n: 2,
    code: 'PG-CA-001',
    title: 'Programa anual de auditorías internas',
    documentType: 'program',
    areaCode: 'CA',
    areaName: 'Calidad',
    published: true,
    content: {
      fields: {
        objetivo:
          'Planificar las auditorías internas del año para verificar la conformidad del sistema de gestión.',
        alcance: 'Cubre todos los procesos del sistema de gestión de calidad e inocuidad.',
      },
      repeatables: {},
    },
    program: {
      periodStart: '2026-01-01',
      periodEnd: '2026-12-31',
      activities: [
        {
          activityId: ACT_AUDIT,
          name: 'Auditoría BPM Planta Monterrey',
          description: 'Auditoría de buenas prácticas de manufactura en la planta.',
          executionEnabled: true,
          responsibleUserId: USER_A,
          schedule: {
            type: 'recurring',
            startDate: '2026-02-01',
            dueDate: null,
            frequency: 'quarterly',
            interval: 1,
            endDate: null,
          },
          expectedEvidence: 'Informe de auditoría',
          observations: '',
          notifyBeforeDays: 7,
        },
        {
          activityId: ACT_REVIEW,
          name: 'Revisión de acciones de auditoría',
          description: 'Seguimiento mensual a las acciones derivadas de las auditorías.',
          executionEnabled: true,
          responsibleUserId: USER_C,
          schedule: {
            type: 'recurring',
            startDate: '2026-09-01',
            dueDate: null,
            frequency: 'monthly',
            interval: 1,
            endDate: null,
          },
          expectedEvidence: 'Registro de seguimiento',
          observations: '',
          notifyBeforeDays: 3,
        },
        {
          activityId: ACT_ANNUAL,
          name: 'Revisión anual del programa',
          description: 'Revisión de eficacia del programa de auditorías del año.',
          executionEnabled: true,
          responsibleUserId: USER_A,
          schedule: {
            type: 'single',
            startDate: null,
            dueDate: '2026-12-15',
            frequency: null,
            interval: null,
            endDate: null,
          },
          expectedEvidence: 'Minuta de revisión',
          observations: '',
          notifyBeforeDays: 15,
        },
      ],
    },
  },
  {
    n: 3,
    code: 'PL-CA-001',
    title: 'Plan de capacitación anual',
    documentType: 'plan',
    areaCode: 'CA',
    areaName: 'Calidad',
    content: {
      fields: {
        objetivo:
          'Desarrollar las competencias del personal conforme a las necesidades del sistema de gestión.',
        alcance: 'Aplica a todo el personal de la organización.',
        estrategia: 'Detección de necesidades, ejecución de cursos y evaluación de la eficacia.',
        recursos: 'Presupuesto de capacitación, instructores internos y externos.',
        seguimiento: 'Revisión trimestral del avance del plan por parte de RRHH y Calidad.',
      },
      repeatables: {
        stages: [
          { etapa: 'Detección de necesidades', responsable: 'Recursos Humanos', periodo: 'Enero' },
          {
            etapa: 'Ejecución de cursos',
            responsable: 'Recursos Humanos',
            periodo: 'Febrero a noviembre',
          },
          { etapa: 'Evaluación de la eficacia', responsable: 'Calidad', periodo: 'Diciembre' },
        ],
      },
    },
  },
  {
    n: 4,
    code: 'PO-DG-001',
    title: 'Política de calidad',
    documentType: 'policy',
    areaCode: 'DG',
    areaName: 'Dirección General',
    content: {
      fields: {
        declaracion:
          'La dirección se compromete a satisfacer los requisitos del cliente y a mejorar continuamente la eficacia del sistema de gestión de calidad e inocuidad.',
        alcance: 'Aplica a todas las actividades y personal de la organización.',
      },
      repeatables: {
        commitments: [
          { enunciado: 'Cumplir los requisitos del cliente, legales y reglamentarios aplicables.' },
          { enunciado: 'Mejorar continuamente el sistema de gestión.' },
          { enunciado: 'Proporcionar los recursos necesarios para la calidad e inocuidad.' },
        ],
      },
    },
  },
];

async function seedStructuredDocuments(): Promise<void> {
  // Áreas del catálogo (idempotente por @@unique[org,kind,name]).
  await prisma.qualityCatalogValue.createMany({
    data: DEMO_AREAS.map((a, i) => ({
      organizationId: ORG_A,
      kind: 'area',
      code: a.code,
      name: a.name,
      sortOrder: i,
      createdBy: USER_A,
    })),
    skipDuplicates: true,
  });

  if (await prisma.document.findUnique({ where: { id: stUuid('c', 1) } })) return;

  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: ORG_A },
    select: { name: true },
  });

  for (const d of STRUCTURED_DOCS) {
    const content = sanitizeStructuredContent(d.documentType, {
      schemaVersion: STRUCTURED_SCHEMA_VERSION,
      templateType: d.documentType,
      fields: d.content.fields,
      repeatables: d.content.repeatables,
      program: d.program,
    }) as StructuredContent;
    const issuedAt = d.published ? new Date('2026-06-01T00:00:00.000Z') : null;
    const nextReviewAt = d.published ? new Date('2027-06-01T00:00:00.000Z') : null;
    const html = renderStructuredHtml(d.documentType, content, {
      organizationName: org.name,
      typeLabel: labelOf(DOCUMENT_TYPES, d.documentType),
      code: d.code,
      versionLabel: INITIAL_VERSION_LABEL,
      title: d.title,
      areaLabel: d.areaName,
      issuedAt: d.published ? '2026-06-01' : null,
      nextReviewAt: d.published ? '2027-06-01' : null,
    });

    const documentId = stUuid('c', d.n);
    await prisma.document.create({
      data: {
        id: documentId,
        organizationId: ORG_A,
        code: d.code,
        title: d.title,
        documentType: d.documentType,
        origin: 'internal',
        status: d.published ? 'effective' : 'draft',
        confidentiality: 'internal',
        currentVersionLabel: INITIAL_VERSION_LABEL,
        siteId: SITE_A,
        responsibleUserId: USER_A,
        ownerArea: d.areaName,
        issuedAt,
        effectiveAt: issuedAt,
        nextReviewAt,
        createdBy: USER_A,
      },
    });
    await prisma.documentVersion.create({
      data: {
        id: stUuid('d', d.n),
        organizationId: ORG_A,
        documentId,
        label: INITIAL_VERSION_LABEL,
        status: d.published ? 'published' : 'draft',
        isCurrent: true,
        author: USER_A,
        updatedBy: USER_A,
        templateKey: d.documentType,
        contentSchemaVersion: STRUCTURED_SCHEMA_VERSION,
        structuredContent: content as unknown as object,
        contentHtml: html,
        contentChecksum: structuredChecksum(content),
        publishedAt: d.published ? issuedAt : null,
      },
    });
    await prisma.documentHistory.create({
      data: { organizationId: ORG_A, documentId, action: 'document.created', actorUserId: USER_A },
    });

    // Avanza el contador del código para que la UI proponga el siguiente consecutivo.
    const prefix = getTemplateDefinition(d.documentType)?.codePrefix ?? 'DO';
    await prisma.documentCodeCounter.upsert({
      where: {
        organizationId_codePrefix_areaCode: {
          organizationId: ORG_A,
          codePrefix: prefix,
          areaCode: d.areaCode,
        },
      },
      update: { lastSeq: 1 },
      create: { organizationId: ORG_A, codePrefix: prefix, areaCode: d.areaCode, lastSeq: 1 },
    });
  }
}

// --- SEED documental: procedimientos completos + versionado real 1.0/2.0/3.0 ---
// Demo realista para validar documentos estructurados multipágina, control de
// cambios por versión formal, herencia de contenido entre versiones e
// inmutabilidad del histórico. Cada versión mayor (x.0) HEREDA el contenido de la
// anterior y agrega las secciones del cambio (spread en código = herencia literal).
// Idempotente: guarda por id fijo del primer documento (sufijo `d3`).

/** UUID determinista para los procedimientos versionados de la demo (sufijo `d3`;
 * `c` = documento, `d` = versión; ambos hex para formar un UUID válido). */
function vpUuid(kind: 'c' | 'd', n: number): string {
  return `00000000-0000-4000-8000-00000000d3${kind}${n.toString(16)}`;
}

/**
 * SEED: 3 procedimientos estructurados completos con versionado formal real. Cada
 * versión es una fila `documentVersion` independiente; solo la última queda vigente
 * (`published` + `isCurrent`) y las anteriores quedan `obsolete`. El documento apunta
 * su `currentVersionLabel` a la versión vigente. Idempotente por guarda de id fijo.
 */
async function seedVersionedProcedures(): Promise<void> {
  if (await prisma.document.findUnique({ where: { id: vpUuid('c', 1) } })) return;

  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: ORG_A },
    select: { name: true },
  });

  let vSeq = 0;
  let maxSeq = 1; // PR-CA-001 ya existe en seedStructuredDocuments.
  for (const d of VERSIONED_PROCEDURES) {
    const documentId = vpUuid('c', d.n);
    const vigente = d.versions[d.versions.length - 1]!;
    const docIssued = new Date(`${vigente.issuedAt}T00:00:00.000Z`);
    const docReview = new Date(`${addYear(vigente.issuedAt)}T00:00:00.000Z`);

    await prisma.document.create({
      data: {
        id: documentId,
        organizationId: ORG_A,
        code: d.code,
        title: d.title,
        documentType: 'procedure',
        origin: 'internal',
        status: 'effective',
        confidentiality: 'internal',
        currentVersionLabel: vigente.label,
        siteId: SITE_A,
        responsibleUserId: USER_A,
        ownerArea: d.areaName,
        issuedAt: docIssued,
        effectiveAt: docIssued,
        nextReviewAt: docReview,
        createdBy: USER_A,
      },
    });

    for (const v of d.versions) {
      vSeq += 1;
      const content = sanitizeStructuredContent('procedure', {
        schemaVersion: STRUCTURED_SCHEMA_VERSION,
        templateType: 'procedure',
        fields: v.content.fields,
        repeatables: v.content.repeatables,
      }) as StructuredContent;
      const vIssued = new Date(`${v.issuedAt}T00:00:00.000Z`);
      const isVigente = v.status === 'published';
      const html = renderStructuredHtml('procedure', content, {
        organizationName: org.name,
        typeLabel: labelOf(DOCUMENT_TYPES, 'procedure'),
        code: d.code,
        versionLabel: v.label,
        title: d.title,
        areaLabel: d.areaName,
        issuedAt: v.issuedAt,
        nextReviewAt: isVigente ? addYear(v.issuedAt) : null,
      });
      await prisma.documentVersion.create({
        data: {
          id: vpUuid('d', vSeq),
          organizationId: ORG_A,
          documentId,
          label: v.label,
          status: v.status,
          isCurrent: isVigente,
          author: USER_A,
          updatedBy: USER_A,
          changeNotes: v.changeNotes,
          createdAt: vIssued,
          templateKey: 'procedure',
          contentSchemaVersion: STRUCTURED_SCHEMA_VERSION,
          structuredContent: content as unknown as object,
          contentHtml: html,
          contentChecksum: structuredChecksum(content),
          publishedAt: vIssued,
        },
      });
    }

    await prisma.documentHistory.create({
      data: { organizationId: ORG_A, documentId, action: 'document.created', actorUserId: USER_A },
    });
    maxSeq = Math.max(maxSeq, seqFromCode(d.code));
  }

  // Avanza el contador PR/CA al último consecutivo usado (para que la UI proponga el siguiente).
  await prisma.documentCodeCounter.upsert({
    where: {
      organizationId_codePrefix_areaCode: {
        organizationId: ORG_A,
        codePrefix: 'PR',
        areaCode: 'CA',
      },
    },
    update: { lastSeq: maxSeq },
    create: { organizationId: ORG_A, codePrefix: 'PR', areaCode: 'CA', lastSeq: maxSeq },
  });
}

/**
 * DOC-003: activa la EJECUCIÓN del Programa oficial publicado (PG-CA-001). Debe
 * correr DESPUÉS de `seedProjectsAndTasks` para que el contador de folios de tareas
 * ya esté avanzado (las tareas del programa continúan la numeración sin chocar con
 * los folios fijos del seed). `activateProgram` es idempotente; el guard evita
 * trabajo repetido al re-sembrar. Genera ocurrencias + tareas nativas como en
 * producción, dejando poblada la vista de Ejecución.
 */
async function seedProgramExecution(): Promise<void> {
  for (const d of STRUCTURED_DOCS) {
    if (!(d.published && d.documentType === 'program')) continue;
    const documentId = stUuid('c', d.n);
    const already = await prisma.programActivityInstance.count({ where: { documentId } });
    if (already > 0) continue;
    await activateProgram(ORG_A, USER_A, documentId, stUuid('d', d.n));
  }
}

/**
 * DOC-002: referencia inteligente (@) y formato emitido (//) de demostración.
 * PR-CA-001 referencia a PO-DG-001 y emite FO-CA-001 (bitácora). Idempotente.
 */
async function seedSmartReferences(): Promise<void> {
  const FO_DOC = stUuid('c', 5);
  if (await prisma.document.findUnique({ where: { id: FO_DOC } })) return;
  if (!(await prisma.document.findUnique({ where: { id: stUuid('c', 1) } }))) return;

  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: ORG_A },
    select: { name: true },
  });
  const PR = stUuid('c', 1);
  const PR_VER = stUuid('d', 1);
  const PODG = stUuid('c', 4);
  const FO_VER = stUuid('d', 5);

  // 1) Formato emitido FO-CA-001 (borrador v1.0).
  const formContent = sanitizeStructuredContent('form', {
    fields: {
      proposito: 'Registrar cada producto no conforme detectado, su disposición y responsable.',
    },
    repeatables: {},
  }) as StructuredContent;
  const formHtml = renderStructuredHtml('form', formContent, {
    organizationName: org.name,
    typeLabel: labelOf(DOCUMENT_TYPES, 'form'),
    code: 'FO-CA-001',
    versionLabel: INITIAL_VERSION_LABEL,
    title: 'Bitácora de producto no conforme',
    areaLabel: 'Calidad',
  });
  await prisma.document.create({
    data: {
      id: FO_DOC,
      organizationId: ORG_A,
      code: 'FO-CA-001',
      title: 'Bitácora de producto no conforme',
      documentType: 'form',
      origin: 'internal',
      status: 'draft',
      confidentiality: 'internal',
      currentVersionLabel: INITIAL_VERSION_LABEL,
      siteId: SITE_A,
      responsibleUserId: USER_A,
      ownerArea: 'Calidad',
      createdBy: USER_A,
    },
  });
  await prisma.documentVersion.create({
    data: {
      id: FO_VER,
      organizationId: ORG_A,
      documentId: FO_DOC,
      label: INITIAL_VERSION_LABEL,
      status: 'draft',
      isCurrent: true,
      author: USER_A,
      updatedBy: USER_A,
      templateKey: 'form',
      contentSchemaVersion: STRUCTURED_SCHEMA_VERSION,
      structuredContent: formContent as unknown as object,
      contentHtml: formHtml,
      contentChecksum: structuredChecksum(formContent),
    },
  });
  await prisma.documentHistory.create({
    data: {
      organizationId: ORG_A,
      documentId: FO_DOC,
      action: 'document.created',
      actorUserId: USER_A,
    },
  });
  await prisma.documentCodeCounter.upsert({
    where: {
      organizationId_codePrefix_areaCode: {
        organizationId: ORG_A,
        codePrefix: 'FO',
        areaCode: 'CA',
      },
    },
    update: { lastSeq: 1 },
    create: { organizationId: ORG_A, codePrefix: 'FO', areaCode: 'CA', lastSeq: 1 },
  });

  // 2) PR-CA-001 con referencia @ (→ PO-DG-001) y formato emitido // (→ FO-CA-001).
  const base = STRUCTURED_DOCS[0]!.content;
  const activities = base.repeatables.activities ?? [];
  const prContent = sanitizeStructuredContent('procedure', {
    fields: {
      objetivo: {
        segments: [
          { type: 'text', text: `${base.fields.objetivo} Ver ` },
          {
            type: 'ref',
            relationType: 'reference',
            targetDocumentId: PODG,
            code: 'PO-DG-001',
            title: 'Política de calidad',
          },
          { type: 'text', text: '.' },
        ],
      },
      alcance: base.fields.alcance,
    },
    repeatables: {
      responsibilities: base.repeatables.responsibilities ?? [],
      activities: activities.map((a, i) =>
        i === activities.length - 1
          ? {
              ...a,
              descripcion: {
                segments: [
                  { type: 'text', text: `${a.descripcion} Registrar en ` },
                  {
                    type: 'ref',
                    relationType: 'issued_form',
                    targetDocumentId: FO_DOC,
                    code: 'FO-CA-001',
                    title: 'Bitácora de producto no conforme',
                  },
                  { type: 'text', text: '.' },
                ],
              },
            }
          : a,
      ),
    },
  }) as StructuredContent;
  const resolved = {
    [PODG]: {
      documentId: PODG,
      code: 'PO-DG-001',
      title: 'Política de calidad',
      typeLabel: 'Política',
      versionLabel: INITIAL_VERSION_LABEL,
      statusLabel: 'Borrador',
      available: true,
    },
    [FO_DOC]: {
      documentId: FO_DOC,
      code: 'FO-CA-001',
      title: 'Bitácora de producto no conforme',
      typeLabel: 'Formato',
      versionLabel: INITIAL_VERSION_LABEL,
      statusLabel: 'Borrador',
      available: true,
    },
  };
  const prHtml = renderStructuredHtml(
    'procedure',
    prContent,
    {
      organizationName: org.name,
      typeLabel: labelOf(DOCUMENT_TYPES, 'procedure'),
      code: 'PR-CA-001',
      versionLabel: INITIAL_VERSION_LABEL,
      title: 'Control de producto no conforme',
      areaLabel: 'Calidad',
    },
    { resolved },
  );
  await prisma.documentVersion.update({
    where: { id: PR_VER },
    data: {
      structuredContent: prContent as unknown as object,
      contentHtml: prHtml,
      contentChecksum: structuredChecksum(prContent),
    },
  });

  // 3) Relaciones versionadas a PR-CA-001 v1.0.
  await prisma.documentRelation.createMany({
    data: [
      {
        organizationId: ORG_A,
        documentId: PR,
        relationType: 'reference',
        relatedDocumentId: PODG,
        sourceVersionId: PR_VER,
        active: true,
        createdBy: USER_A,
      },
      {
        organizationId: ORG_A,
        documentId: PR,
        relationType: 'issued_form',
        relatedDocumentId: FO_DOC,
        sourceVersionId: PR_VER,
        active: true,
        createdBy: USER_A,
        label: 'Bitácora de producto no conforme',
      },
    ],
    skipDuplicates: true,
  });
}

/** UUID determinista para la demo de control documental. */
function ctlUuid(kind: 'c' | 'd', n: number): string {
  return `00000000-0000-4000-8000-00000000c1${kind}${n.toString(16)}`;
}

async function seedControlDocuments(): Promise<void> {
  if (await prisma.document.findUnique({ where: { id: ctlUuid('c', 1) } })) return;

  const content = sanitizeContent(getTemplate('policy')!.build());
  const html = renderContentHtml(content);
  const sum = contentChecksum(content);
  const now = new Date('2026-08-04T00:00:00.000Z');
  const soon = new Date('2026-08-14T00:00:00.000Z');
  const far = new Date('2027-08-04T00:00:00.000Z');

  async function makeDoc(
    n: number,
    code: string,
    title: string,
    docStatus: string,
    versionStatus: string,
    isCurrent: boolean,
    nextReviewAt: Date | null,
  ) {
    const documentId = ctlUuid('c', n);
    const versionId = ctlUuid('d', n);
    await prisma.document.create({
      data: {
        id: documentId,
        organizationId: ORG_A,
        code,
        title,
        documentType: 'policy',
        origin: 'internal',
        status: docStatus,
        confidentiality: 'internal',
        currentVersionLabel: 'v1',
        siteId: SITE_A,
        responsibleUserId: USER_A,
        createdBy: USER_A,
        issuedAt: now,
        nextReviewAt,
      },
    });
    await prisma.documentVersion.create({
      data: {
        id: versionId,
        organizationId: ORG_A,
        documentId,
        label: 'v1',
        status: versionStatus,
        isCurrent,
        author: USER_A,
        updatedBy: USER_A,
        changeNotes: 'Versión inicial',
        templateKey: 'policy',
        contentSchemaVersion: CONTENT_SCHEMA_VERSION,
        contentJson: content as unknown as object,
        contentHtml: html,
        contentChecksum: sum,
        pageConfig: sanitizePageConfig(DEFAULT_PAGE_CONFIG) as unknown as object,
        publishedAt: versionStatus === 'published' ? now : null,
      },
    });
    await prisma.documentStatusHistory.create({
      data: {
        organizationId: ORG_A,
        documentId,
        versionId,
        toStatus: versionStatus,
        actorUserId: USER_A,
        comment: 'Seed',
      },
    });
    return { documentId, versionId };
  }

  await makeDoc(1, 'CTL-01', 'Política en borrador', 'draft', 'draft', true, null);

  const d2 = await makeDoc(2, 'CTL-02', 'Política en revisión', 'draft', 'in_review', true, null);
  const wf2 = await prisma.documentWorkflow.create({
    data: {
      organizationId: ORG_A,
      documentId: d2.documentId,
      versionId: d2.versionId,
      stage: 'review',
      createdBy: USER_A,
    },
  });
  await prisma.documentWorkflowStep.createMany({
    data: [
      {
        organizationId: ORG_A,
        workflowId: wf2.id,
        documentId: d2.documentId,
        versionId: d2.versionId,
        role: 'reviewer',
        userId: USER_C,
        sequence: 1,
        status: 'pending',
      },
      {
        organizationId: ORG_A,
        workflowId: wf2.id,
        documentId: d2.documentId,
        versionId: d2.versionId,
        role: 'approver',
        userId: USER_C,
        sequence: 2,
        status: 'pending',
      },
    ],
  });

  const d3 = await makeDoc(
    3,
    'CTL-03',
    'Política en aprobación',
    'draft',
    'in_approval',
    true,
    null,
  );
  const wf3 = await prisma.documentWorkflow.create({
    data: {
      organizationId: ORG_A,
      documentId: d3.documentId,
      versionId: d3.versionId,
      stage: 'approval',
      createdBy: USER_A,
    },
  });
  await prisma.documentWorkflowStep.createMany({
    data: [
      {
        organizationId: ORG_A,
        workflowId: wf3.id,
        documentId: d3.documentId,
        versionId: d3.versionId,
        role: 'reviewer',
        userId: USER_C,
        sequence: 1,
        status: 'approved',
        decidedBy: USER_C,
        decidedAt: now,
      },
      {
        organizationId: ORG_A,
        workflowId: wf3.id,
        documentId: d3.documentId,
        versionId: d3.versionId,
        role: 'approver',
        userId: USER_C,
        sequence: 2,
        status: 'pending',
      },
    ],
  });
  await prisma.documentApproval.create({
    data: {
      organizationId: ORG_A,
      documentId: d3.documentId,
      versionId: d3.versionId,
      actorUserId: USER_C,
      stage: 'review',
      decision: 'approved',
      contentChecksum: sum,
    },
  });

  const d4 = await makeDoc(4, 'CTL-04', 'Política vigente', 'effective', 'published', true, far);
  await prisma.documentDistribution.create({
    data: {
      organizationId: ORG_A,
      documentId: d4.documentId,
      versionId: d4.versionId,
      targetType: 'user',
      userId: USER_C,
      distributedBy: USER_A,
      readRequired: true,
    },
  });
  await prisma.documentReadAck.create({
    data: {
      organizationId: ORG_A,
      documentId: d4.documentId,
      versionId: d4.versionId,
      userId: USER_A,
      contentChecksum: sum,
      statement: 'Confirmo que he leído y comprendido esta versión del documento.',
    },
  });
  await prisma.documentControlledCopy.create({
    data: {
      organizationId: ORG_A,
      documentId: d4.documentId,
      versionId: d4.versionId,
      copyNumber: 1,
      recipient: 'Planta Norte',
      format: 'printed',
      issuedBy: USER_A,
      status: 'active',
    },
  });

  await makeDoc(5, 'CTL-05', 'Política próxima a revisión', 'effective', 'published', true, soon);
  await makeDoc(6, 'CTL-06', 'Política obsoleta', 'obsolete', 'obsolete', false, null);
}

/** UUID determinista para la demo CAPA por tipo de entidad. */
function capaUuid(kind: '0' | '1' | '2' | '3' | '4' | '5' | '6', n: number): string {
  return `00000000-0000-4000-8000-00000ca${kind}${n.toString(16).padStart(4, '0')}`;
}

/**
 * Datos demo del módulo CAPA (TASK-007). Cubre distintos estados del ciclo,
 * severidad crítica, vencidas, acciones con responsables y estados, evidencia
 * (solo metadata, sin binarios) e historial representativo. Idempotente.
 */
async function seedCapa(): Promise<void> {
  if (await prisma.capa.findUnique({ where: { id: capaUuid('0', 1) } })) return;

  const YEAR = 2026;
  const past = new Date('2026-07-01T00:00:00.000Z'); // vencida (hoy 2026-08-05)
  const future = new Date('2026-12-31T00:00:00.000Z');
  const detected = new Date('2026-08-01T00:00:00.000Z');

  interface CapaDef {
    n: number;
    folioSeq: number;
    title: string;
    description: string;
    sourceType: string;
    status: string;
    severity: string;
    priority: string;
    scope: string;
    impacts: string[];
    responsible: string | null;
    targetDate: Date | null;
    problemWhat?: string;
    objectiveEvidence?: string;
  }

  const DEFS: CapaDef[] = [
    {
      n: 1,
      folioSeq: 1,
      title: 'Registro incompleto de temperatura',
      description: 'Se detectó un registro de temperatura sin firmar en Planta Norte.',
      sourceType: 'internal_nc',
      status: 'draft',
      severity: 'low',
      priority: 'normal',
      scope: 'point',
      impacts: ['quality'],
      responsible: null,
      targetDate: null,
    },
    {
      n: 2,
      folioSeq: 2,
      title: 'Desviación de peso en línea de envasado',
      description: 'Peso neto por debajo de especificación en un lote.',
      sourceType: 'deviation',
      status: 'reported',
      severity: 'medium',
      priority: 'high',
      scope: 'batch',
      impacts: ['quality', 'customer'],
      responsible: USER_C,
      targetDate: future,
    },
    {
      n: 3,
      folioSeq: 3,
      title: 'Queja de cliente por material extraño',
      description: 'Cliente reporta presencia de material extraño en producto.',
      sourceType: 'customer_complaint',
      status: 'containment',
      severity: 'high',
      priority: 'urgent',
      scope: 'batch',
      impacts: ['safety', 'customer', 'reputation'],
      responsible: USER_C,
      targetDate: future,
      problemWhat: 'Material extraño detectado por el cliente',
    },
    {
      n: 4,
      folioSeq: 4,
      title: 'Hallazgo de auditoría: control de plagas',
      description: 'Auditoría interna detecta estaciones de control sin verificación.',
      sourceType: 'audit_nc',
      status: 'under_investigation',
      severity: 'high',
      priority: 'high',
      scope: 'site',
      impacts: ['safety', 'legal'],
      responsible: USER_C,
      targetDate: future,
      problemWhat: 'Estaciones de control de plagas sin verificar',
      objectiveEvidence: 'Bitácora de verificación incompleta',
    },
    {
      n: 5,
      folioSeq: 5,
      title: 'Resultado fuera de especificación en producto terminado',
      description: 'Análisis microbiológico fuera de límite en producto terminado.',
      sourceType: 'out_of_spec',
      status: 'action_plan',
      severity: 'critical',
      priority: 'urgent',
      scope: 'batch',
      impacts: ['safety', 'quality', 'product'],
      responsible: USER_A,
      targetDate: past, // vencida
      problemWhat: 'Recuento microbiológico fuera de especificación',
      objectiveEvidence: 'Reporte de laboratorio',
    },
    {
      n: 6,
      folioSeq: 6,
      title: 'Incidente de inocuidad por temperatura de cámara',
      description: 'Cámara de refrigeración superó el límite durante 3 horas.',
      sourceType: 'safety_incident',
      status: 'effectiveness_review',
      severity: 'high',
      priority: 'high',
      scope: 'line',
      impacts: ['safety', 'product'],
      responsible: USER_C,
      targetDate: future,
      problemWhat: 'Temperatura de cámara fuera de rango',
      objectiveEvidence: 'Gráfico de temperatura',
    },
    {
      n: 7,
      folioSeq: 7,
      title: 'No conformidad de etiquetado (cerrada)',
      description: 'Etiqueta sin fecha de caducidad en un lote; corregido y verificado.',
      sourceType: 'internal_nc',
      status: 'closed',
      severity: 'medium',
      priority: 'normal',
      scope: 'batch',
      impacts: ['legal', 'customer'],
      responsible: USER_C,
      targetDate: past,
      problemWhat: 'Etiqueta sin fecha de caducidad',
      objectiveEvidence: 'Muestras de etiqueta',
    },
    {
      n: 8,
      folioSeq: 8,
      title: 'Oportunidad de mejora: capacitación en higiene',
      description: 'Se propone reforzar la capacitación de higiene del personal.',
      sourceType: 'improvement',
      status: 'reported',
      severity: 'low',
      priority: 'normal',
      scope: 'organization',
      impacts: ['personnel', 'quality'],
      responsible: USER_A,
      targetDate: past, // vencida
    },
  ];

  for (const d of DEFS) {
    const capaId = capaUuid('0', d.n);
    await prisma.capa.create({
      data: {
        id: capaId,
        organizationId: ORG_A,
        folio: `CAPA-${YEAR}-${String(d.folioSeq).padStart(4, '0')}`,
        year: YEAR,
        title: d.title,
        description: d.description,
        sourceType: d.sourceType,
        status: d.status,
        siteId: SITE_A,
        severity: d.severity,
        priority: d.priority,
        scope: d.scope,
        impacts: d.impacts,
        responsibleUserId: d.responsible,
        reportedBy: USER_A,
        detectedAt: detected,
        targetDate: d.targetDate,
        problemWhat: d.problemWhat ?? null,
        objectiveEvidence: d.objectiveEvidence ?? null,
        createdBy: USER_A,
      },
    });
    await prisma.capaStatusHistory.create({
      data: {
        organizationId: ORG_A,
        capaId,
        event: 'created',
        toStatus: 'draft',
        actorUserId: USER_A,
        detail: `Folio CAPA-${YEAR}-${String(d.folioSeq).padStart(4, '0')}`,
      },
    });
  }

  // Acción inmediata (contención) para la queja de cliente (n=3) y la auditoría (n=4).
  await prisma.capaImmediateAction.createMany({
    data: [
      {
        id: capaUuid('1', 3),
        organizationId: ORG_A,
        capaId: capaUuid('0', 3),
        actionType: 'containment',
        description: 'Retener y segregar el lote afectado',
        responsibleUserId: USER_C,
        status: 'completed',
        executedAt: detected,
        createdBy: USER_A,
      },
      {
        id: capaUuid('1', 4),
        organizationId: ORG_A,
        capaId: capaUuid('0', 4),
        actionType: 'correction',
        description: 'Verificar de inmediato todas las estaciones',
        responsibleUserId: USER_C,
        status: 'in_progress',
        createdBy: USER_A,
      },
    ],
  });

  // Causa raíz (5 porqués) para investigación (4), plan (5), eficacia (6) y cerrada (7).
  for (const [n, root] of [
    [4, 'Falta de un calendario de verificación de estaciones'],
    [5, 'Desviación en el proceso de pasteurización'],
    [6, 'Falla del sensor de temperatura sin alarma'],
    [7, 'Plantilla de etiqueta desactualizada'],
  ] as const) {
    const rcaId = capaUuid('2', n);
    await prisma.capaRootCauseAnalysis.create({
      data: {
        id: rcaId,
        organizationId: ORG_A,
        capaId: capaUuid('0', n),
        method: 'five_whys',
        rootCause: root,
        investigatorUserId: USER_C,
        concludedAt: detected,
        createdBy: USER_A,
      },
    });
    await prisma.capaWhyStep.createMany({
      data: [
        {
          organizationId: ORG_A,
          capaId: capaUuid('0', n),
          rcaId,
          level: 1,
          answer: 'Se observó la desviación.',
        },
        {
          organizationId: ORG_A,
          capaId: capaUuid('0', n),
          rcaId,
          level: 2,
          answer: 'El control no se ejecutó.',
        },
        { organizationId: ORG_A, capaId: capaUuid('0', n), rcaId, level: 3, answer: root },
      ],
    });
  }

  // Plan de acciones para el plan (5), la eficacia (6) y la cerrada (7).
  await prisma.capaAction.createMany({
    data: [
      {
        id: capaUuid('4', 5),
        organizationId: ORG_A,
        capaId: capaUuid('0', 5),
        actionType: 'corrective',
        description: 'Revalidar parámetros de pasteurización',
        responsibleUserId: USER_A,
        dueDate: future,
        priority: 'urgent',
        status: 'in_progress',
        progress: 40,
        createdBy: USER_A,
      },
      {
        id: capaUuid('4', 15),
        organizationId: ORG_A,
        capaId: capaUuid('0', 5),
        actionType: 'preventive',
        description: 'Capacitar al personal de proceso',
        responsibleUserId: USER_C,
        dueDate: future,
        priority: 'high',
        status: 'pending',
        progress: 0,
        createdBy: USER_A,
      },
      {
        id: capaUuid('4', 6),
        organizationId: ORG_A,
        capaId: capaUuid('0', 6),
        actionType: 'maintenance',
        description: 'Reemplazar sensor y configurar alarma',
        responsibleUserId: USER_A,
        dueDate: past,
        priority: 'high',
        status: 'completed',
        progress: 100,
        closedAt: detected,
        createdBy: USER_A,
      },
      {
        id: capaUuid('4', 7),
        organizationId: ORG_A,
        capaId: capaUuid('0', 7),
        actionType: 'document_change',
        description: 'Actualizar plantilla de etiqueta',
        responsibleUserId: USER_C,
        dueDate: past,
        priority: 'normal',
        status: 'completed',
        progress: 100,
        closedAt: detected,
        createdBy: USER_A,
      },
    ],
  });

  // Verificación de eficacia para la cerrada (7): eficaz, verificada por otro usuario.
  await prisma.capaEffectivenessReview.create({
    data: {
      id: capaUuid('5', 7),
      organizationId: ORG_A,
      capaId: capaUuid('0', 7),
      criterion: 'Sin recurrencia de etiquetas sin caducidad en 3 lotes',
      method: 'Revisión documental',
      executedAt: detected,
      verifierUserId: USER_A,
      conclusion: 'effective',
      createdBy: USER_A,
    },
  });

  // Cierre de la CAPA 7 (metadata; acuse interno, no firma legal).
  await prisma.capa.update({
    where: { id: capaUuid('0', 7) },
    data: {
      closedBy: USER_A,
      closedAt: detected,
      closureSummary: 'Causa eliminada; verificación eficaz sin recurrencia.',
      closureChecksum: 'seed-capa-07-closure',
    },
  });

  // Evidencia (solo metadata; binarios fuera de PostgreSQL).
  await prisma.capaFile.createMany({
    data: [
      {
        id: capaUuid('6', 4),
        organizationId: ORG_A,
        capaId: capaUuid('0', 4),
        evidenceType: 'investigation',
        originalName: 'bitacora-plagas.pdf',
        storedName: 'seed-capa-04.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 12000,
        extension: 'pdf',
        storageKey: `${ORG_A}/seed-capa-04.pdf`,
        checksum: 'seed-capa-04',
        uploadedBy: USER_A,
      },
      {
        id: capaUuid('6', 7),
        organizationId: ORG_A,
        capaId: capaUuid('0', 7),
        evidenceType: 'closure',
        originalName: 'etiqueta-corregida.png',
        storedName: 'seed-capa-07.png',
        mimeType: 'image/png',
        sizeBytes: 34000,
        extension: 'png',
        storageKey: `${ORG_A}/seed-capa-07.png`,
        checksum: 'seed-capa-07',
        uploadedBy: USER_A,
      },
    ],
  });

  // Ajusta el contador de folios para que las CAPA creadas por la app continúen.
  await prisma.capaFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: YEAR } },
    create: { organizationId: ORG_A, year: YEAR, lastSeq: DEFS.length },
    update: { lastSeq: DEFS.length },
  });
}

/** UUID determinista para la demo de análisis de calidad (TASK-008). */
function qaUuid(
  kind: 'a' | 'c' | 'b' | 'd' | 'e' | 'f' | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7',
  n: number,
): string {
  return `00000000-0000-4000-8000-0a8${kind}${n.toString(16).padStart(8, '0')}`;
}

/**
 * Datos demo de análisis de calidad (TASK-008): Ishikawa aprobado, árbol de
 * causas, Pareto, AMEF, recurrencia, comparación de 3 CAPA y uno con cambios
 * solicitados; hipótesis descartadas/confirmadas, evidencia (metadata), acción
 * creada desde análisis e historial. Idempotente. Sin datos personales reales.
 */
async function seedQualityAnalysis(): Promise<void> {
  if (await prisma.qualityAnalysis.findUnique({ where: { id: qaUuid('a', 1) } })) return;
  const now = new Date('2026-08-04T00:00:00.000Z');
  const capa = (n: number) => capaUuid('0', n);
  const hist = (analysisId: string, event: string, summary?: string) =>
    prisma.qualityAnalysisHistory.create({
      data: {
        organizationId: ORG_A,
        analysisId,
        event,
        actorUserId: USER_A,
        summary: summary ?? null,
      },
    });

  // 1 + 7 + 9. Ishikawa APROBADO con hipótesis confirmada/descartada/contribuyente.
  const a1 = qaUuid('a', 1);
  await prisma.qualityAnalysis.create({
    data: {
      id: a1,
      organizationId: ORG_A,
      capaId: capa(4),
      type: 'ishikawa',
      title: 'Ishikawa: control de plagas',
      objective: 'Identificar causas del hallazgo de auditoría',
      status: 'approved',
      version: 1,
      responsibleUserId: USER_C,
      reviewerUserId: USER_A,
      approverUserId: USER_A,
      approvedAt: now,
      createdBy: USER_A,
    },
  });
  const cats = ['Mano de obra', 'Método', 'Maquinaria', 'Materiales', 'Medición', 'Medio ambiente'];
  const catIds: string[] = [];
  for (let i = 0; i < cats.length; i += 1) {
    const id = qaUuid('c', 1 + i);
    catIds.push(id);
    await prisma.ishikawaCategory.create({
      data: {
        id,
        organizationId: ORG_A,
        analysisId: a1,
        name: cats[i]!,
        position: i + 1,
        createdBy: USER_A,
      },
    });
  }
  await prisma.qualityHypothesis.createMany({
    data: [
      {
        id: qaUuid('b', 1),
        organizationId: ORG_A,
        analysisId: a1,
        description: 'Falta de calendario de verificación de estaciones',
        ishikawaCategoryId: catIds[1],
        sourceTool: 'ishikawa',
        status: 'confirmed',
        probability: 'high',
        justification: 'Bitácora sin registros en 3 semanas',
        createdBy: USER_A,
      },
      {
        id: qaUuid('b', 2),
        organizationId: ORG_A,
        analysisId: a1,
        description: 'Estaciones físicamente dañadas',
        ishikawaCategoryId: catIds[2],
        sourceTool: 'ishikawa',
        status: 'discarded',
        probability: 'low',
        createdBy: USER_A,
      },
      {
        id: qaUuid('b', 3),
        organizationId: ORG_A,
        analysisId: a1,
        description: 'Personal sin capacitación en el procedimiento',
        ishikawaCategoryId: catIds[0],
        sourceTool: 'ishikawa',
        status: 'contributing',
        probability: 'medium',
        createdBy: USER_A,
      },
    ],
  });
  await prisma.qualityAnalysisConclusion.create({
    data: {
      id: qaUuid('4', 1),
      organizationId: ORG_A,
      analysisId: a1,
      summary: 'La causa raíz es la ausencia de un calendario de verificación.',
      proposedRootCause: 'Falta de calendario de verificación',
      confirmedRootCause: 'Falta de calendario de verificación',
      approvedAt: now,
      createdBy: USER_A,
    },
  });
  await prisma.qualityAnalysisVersion.create({
    data: {
      id: qaUuid('3', 1),
      organizationId: ORG_A,
      analysisId: a1,
      version: 1,
      snapshot: { type: 'ishikawa', title: 'Ishikawa: control de plagas', approved: true },
      approvedBy: USER_A,
    },
  });
  // 10. Evidencia (metadata).
  await prisma.qualityEvidence.create({
    data: {
      id: qaUuid('6', 1),
      organizationId: ORG_A,
      analysisId: a1,
      capaId: capa(4),
      entityType: 'hypothesis',
      entityId: qaUuid('b', 1),
      evidenceType: 'investigation',
      originalName: 'bitacora-verificacion.pdf',
      storedName: 'seed-qa-01.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 18000,
      extension: 'pdf',
      storageKey: `${ORG_A}/seed-qa-01.pdf`,
      checksum: 'seed-qa-01',
      uploadedBy: USER_A,
    },
  });
  // 11. Acción CAPA creada desde el análisis (con vínculo bidireccional).
  const act1 = qaUuid('7', 1);
  await prisma.capaAction.create({
    data: {
      id: act1,
      organizationId: ORG_A,
      capaId: capa(4),
      actionType: 'corrective',
      description: 'Implementar calendario de verificación de estaciones',
      responsibleUserId: USER_C,
      dueDate: new Date('2026-09-30T00:00:00.000Z'),
      priority: 'high',
      status: 'pending',
      createdBy: USER_A,
    },
  });
  await prisma.qualityAnalysisActionLink.create({
    data: {
      id: qaUuid('5', 1),
      organizationId: ORG_A,
      analysisId: a1,
      capaActionId: act1,
      sourceEntity: 'hypothesis',
      sourceId: qaUuid('b', 1),
      createdBy: USER_A,
    },
  });
  await hist(a1, 'analysis_created', 'Ishikawa: control de plagas');
  await hist(a1, 'analysis_approved');
  await hist(a1, 'capa_action_created');

  // 2. Árbol de causas (en desarrollo) con nodos, aristas y causa raíz propuesta.
  const a2 = qaUuid('a', 2);
  await prisma.qualityAnalysis.create({
    data: {
      id: a2,
      organizationId: ORG_A,
      capaId: capa(5),
      type: 'cause_tree',
      title: 'Árbol de causas: fuera de especificación',
      status: 'in_progress',
      startedAt: now,
      responsibleUserId: USER_A,
      createdBy: USER_A,
    },
  });
  const n1 = qaUuid('d', 1);
  const n2 = qaUuid('d', 2);
  const n3 = qaUuid('d', 3);
  await prisma.causeTreeNode.createMany({
    data: [
      {
        id: n1,
        organizationId: ORG_A,
        analysisId: a2,
        type: 'event',
        description: 'Producto fuera de especificación',
        createdBy: USER_A,
      },
      {
        id: n2,
        organizationId: ORG_A,
        analysisId: a2,
        type: 'immediate_cause',
        description: 'Desviación en pasteurización',
        createdBy: USER_A,
      },
      {
        id: n3,
        organizationId: ORG_A,
        analysisId: a2,
        type: 'systemic_cause',
        description: 'Falta de mantenimiento del intercambiador',
        isProposedRootCause: true,
        rootCauseJustification: 'Historial de fallas repetidas',
        createdBy: USER_A,
      },
    ],
  });
  await prisma.causeTreeEdge.createMany({
    data: [
      {
        id: qaUuid('e', 1),
        organizationId: ORG_A,
        analysisId: a2,
        fromNodeId: n2,
        toNodeId: n1,
        relation: 'caused',
        createdBy: USER_A,
      },
      {
        id: qaUuid('e', 2),
        organizationId: ORG_A,
        analysisId: a2,
        fromNodeId: n3,
        toNodeId: n2,
        relation: 'contributed',
        createdBy: USER_A,
      },
    ],
  });
  await hist(a2, 'analysis_created', 'Árbol de causas');

  // 3. Pareto (en desarrollo) con datos.
  const a3 = qaUuid('a', 3);
  await prisma.qualityAnalysis.create({
    data: {
      id: a3,
      organizationId: ORG_A,
      capaId: capa(6),
      type: 'pareto',
      title: 'Pareto: no conformidades por tipo',
      status: 'in_progress',
      startedAt: now,
      responsibleUserId: USER_A,
      config: { cutoff: 80, valueKey: 'count' },
      createdBy: USER_A,
    },
  });
  const paretoData = [
    ['Temperatura', 12],
    ['Etiquetado', 7],
    ['Higiene', 5],
    ['Documentación', 3],
    ['Otros', 1],
  ] as const;
  for (let i = 0; i < paretoData.length; i += 1) {
    await prisma.paretoItem.create({
      data: {
        id: qaUuid('f', 1 + i),
        organizationId: ORG_A,
        analysisId: a3,
        category: paretoData[i]![0],
        count: paretoData[i]![1],
        position: i + 1,
        createdBy: USER_A,
      },
    });
  }
  await hist(a3, 'analysis_created', 'Pareto');

  // 4. AMEF (en desarrollo) con filas y NPR.
  const a4 = qaUuid('a', 4);
  await prisma.qualityAnalysis.create({
    data: {
      id: a4,
      organizationId: ORG_A,
      capaId: capa(5),
      type: 'fmea',
      title: 'AMEF: proceso de pasteurización',
      status: 'in_progress',
      startedAt: now,
      responsibleUserId: USER_A,
      config: { scale: { severityMax: 10, occurrenceMax: 10, detectionMax: 10 } },
      createdBy: USER_A,
    },
  });
  const fmea = [
    ['Pasteurización', 'Temperatura insuficiente', 'Sobrevivencia microbiana', 9, 4, 5, 'high'],
    ['Envasado', 'Sello deficiente', 'Contaminación posterior', 7, 3, 4, 'medium'],
  ] as const;
  for (let i = 0; i < fmea.length; i += 1) {
    const [proc, mode, effect, sev, occ, det, prio] = fmea[i]!;
    await prisma.fmeaRow.create({
      data: {
        id: qaUuid('0', 1 + i),
        organizationId: ORG_A,
        analysisId: a4,
        processStep: proc,
        failureMode: mode,
        effect,
        severity: sev,
        occurrence: occ,
        detection: det,
        npr: sev * occ * det,
        actionPriority: prio,
        position: i + 1,
        createdBy: USER_A,
      },
    });
  }
  await hist(a4, 'analysis_created', 'AMEF');
  await hist(a4, 'fmea_row_created');

  // 5. Recurrencia (en desarrollo) con una coincidencia confirmada.
  const a5 = qaUuid('a', 5);
  await prisma.qualityAnalysis.create({
    data: {
      id: a5,
      organizationId: ORG_A,
      capaId: capa(3),
      type: 'recurrence',
      title: 'Recurrencia: queja de cliente',
      status: 'in_progress',
      startedAt: now,
      responsibleUserId: USER_A,
      createdBy: USER_A,
    },
  });
  await prisma.recurrenceMatch.create({
    data: {
      id: qaUuid('1', 1),
      organizationId: ORG_A,
      analysisId: a5,
      matchedCapaId: capa(1),
      matchReason: 'mismo tipo, mismo sitio',
      confirmation: 'possibly_recurrent',
      justification: 'Ambas en Planta Norte por control de registros',
      confirmedBy: USER_A,
      createdBy: USER_A,
    },
  });
  await hist(a5, 'analysis_created', 'Recurrencia');
  await hist(a5, 'recurrence_confirmed');

  // 6. Comparación de 3 CAPA (en desarrollo).
  const a6 = qaUuid('a', 6);
  await prisma.qualityAnalysis.create({
    data: {
      id: a6,
      organizationId: ORG_A,
      capaId: capa(4),
      type: 'comparative',
      title: 'Comparación de casos de inocuidad',
      status: 'in_progress',
      startedAt: now,
      responsibleUserId: USER_A,
      createdBy: USER_A,
    },
  });
  const compCapas = [capa(3), capa(4), capa(6)];
  for (let i = 0; i < compCapas.length; i += 1) {
    await prisma.comparativeCase.create({
      data: {
        id: qaUuid('2', 1 + i),
        organizationId: ORG_A,
        analysisId: a6,
        capaId: compCapas[i]!,
        position: i + 1,
        createdBy: USER_A,
      },
    });
  }
  await hist(a6, 'analysis_created', 'Comparación');

  // 8. Análisis con CAMBIOS SOLICITADOS (libre).
  const a7 = qaUuid('a', 7);
  await prisma.qualityAnalysis.create({
    data: {
      id: a7,
      organizationId: ORG_A,
      capaId: capa(2),
      type: 'freeform',
      title: 'Análisis libre: desviación de peso',
      status: 'changes_requested',
      startedAt: now,
      responsibleUserId: USER_C,
      reviewerUserId: USER_A,
      createdBy: USER_A,
    },
  });
  await prisma.qualityHypothesis.create({
    data: {
      id: qaUuid('b', 4),
      organizationId: ORG_A,
      analysisId: a7,
      description: 'Calibración de báscula fuera de rango',
      sourceTool: 'freeform',
      status: 'probable',
      probability: 'medium',
      createdBy: USER_A,
    },
  });
  await hist(a7, 'analysis_created', 'Análisis libre');
  await hist(a7, 'changes_requested', 'Falta evidencia de calibración');
}

/** UUID determinista para la demo de proyectos y tareas (TASK-009). */
function ptUuid(kind: '0' | '1' | '2' | '3', n: number): string {
  return `00000000-0000-4000-8000-00000f7${kind}${n.toString(16).padStart(4, '0')}`;
}

/**
 * Datos demo de proyectos y tareas globales (TASK-009). Idempotente (early-return
 * por el primer proyecto). Cubre estados variados, hitos, tareas de proyecto y
 * manual, dependencias, comentarios, una relación a CAPA e historial.
 */
async function seedProjectsAndTasks(): Promise<void> {
  if (await prisma.project.findUnique({ where: { id: ptUuid('0', 1) } })) return;

  const start = new Date('2026-06-01T00:00:00.000Z');
  const past = new Date('2026-07-01T00:00:00.000Z'); // vencida (hoy 2026-08-05)
  const soon = new Date('2026-08-20T00:00:00.000Z');
  const future = new Date('2026-12-31T00:00:00.000Z');

  await prisma.project.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('0', 1),
        organizationId: ORG_A,
        siteId: SITE_A,
        folio: 'PRJ-2026-0001',
        name: 'Implementación de mejoras HACCP',
        description: 'Despliegue de controles y verificación en Planta Norte.',
        objective: 'Cerrar brechas del diagnóstico y reforzar inocuidad.',
        projectType: 'implementation',
        status: 'active',
        priority: 'high',
        responsibleUserId: USER_A,
        sponsorUserId: USER_C,
        startDate: start,
        targetDate: future,
        progress: 40,
        origin: 'capa',
        createdBy: USER_A,
      },
      {
        id: ptUuid('0', 2),
        organizationId: ORG_A,
        folio: 'PRJ-2026-0002',
        name: 'Certificación FSSC 22000',
        projectType: 'certification',
        status: 'planned',
        priority: 'normal',
        responsibleUserId: USER_C,
        startDate: new Date('2026-09-01T00:00:00.000Z'),
        targetDate: new Date('2027-03-31T00:00:00.000Z'),
        progress: 0,
        createdBy: USER_A,
      },
      {
        id: ptUuid('0', 3),
        organizationId: ORG_A,
        folio: 'PRJ-2026-0003',
        name: 'Digitalización documental',
        projectType: 'documentation',
        status: 'draft',
        priority: 'low',
        createdBy: USER_A,
      },
      {
        id: ptUuid('0', 4),
        organizationId: ORG_A,
        folio: 'PRJ-2026-0004',
        name: 'Reducción de mermas',
        projectType: 'continuous_improvement',
        status: 'on_hold',
        priority: 'normal',
        responsibleUserId: USER_A,
        startDate: start,
        targetDate: past, // en riesgo/vencido
        progress: 25,
        createdBy: USER_A,
      },
      {
        id: ptUuid('0', 5),
        organizationId: ORG_A,
        folio: 'PRJ-2026-0005',
        name: 'Actualización de infraestructura de frío',
        projectType: 'infrastructure',
        status: 'completed',
        priority: 'high',
        responsibleUserId: USER_C,
        startDate: new Date('2026-01-01T00:00:00.000Z'),
        targetDate: new Date('2026-05-31T00:00:00.000Z'),
        closedAt: new Date('2026-05-28T00:00:00.000Z'),
        progress: 100,
        createdBy: USER_A,
      },
    ],
  });

  await prisma.projectMember.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('1', 101),
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        userId: USER_A,
        role: 'lead',
        addedBy: USER_A,
      },
      {
        id: ptUuid('1', 102),
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        userId: USER_C,
        role: 'member',
        addedBy: USER_A,
      },
    ],
  });

  await prisma.projectMilestone.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('1', 1),
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        name: 'Diagnóstico de brechas',
        status: 'reached',
        targetDate: new Date('2026-06-15T00:00:00.000Z'),
        actualDate: new Date('2026-06-14T00:00:00.000Z'),
        responsibleUserId: USER_A,
        sequence: 1,
        createdBy: USER_A,
      },
      {
        id: ptUuid('1', 2),
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        name: 'Plan de acciones aprobado',
        status: 'pending',
        targetDate: soon,
        responsibleUserId: USER_C,
        sequence: 2,
        createdBy: USER_A,
      },
      {
        id: ptUuid('1', 3),
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        name: 'Verificación de eficacia',
        status: 'at_risk',
        targetDate: new Date('2026-11-30T00:00:00.000Z'),
        responsibleUserId: USER_A,
        sequence: 3,
        createdBy: USER_A,
      },
    ],
  });

  await prisma.projectRelation.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('3', 1),
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        relationType: 'capa',
        targetId: capaUuid('0', 1),
        note: 'Proyecto derivado de la CAPA de inocuidad.',
        createdBy: USER_A,
      },
    ],
  });

  // Tareas nativas (del proyecto 1 y una manual independiente).
  await prisma.task.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('2', 1),
        organizationId: ORG_A,
        siteId: SITE_A,
        folio: 'TSK-2026-0001',
        title: 'Definir plan de verificación de estaciones',
        taskType: 'project',
        origin: 'project',
        status: 'pending',
        priority: 'high',
        projectId: ptUuid('0', 1),
        milestoneId: ptUuid('1', 2),
        responsibleUserId: USER_A,
        startDate: start,
        targetDate: soon,
        estimatedHours: 8,
        createdBy: USER_A,
      },
      {
        id: ptUuid('2', 2),
        organizationId: ORG_A,
        folio: 'TSK-2026-0002',
        title: 'Actualizar procedimientos de limpieza',
        taskType: 'project',
        origin: 'project',
        status: 'in_progress',
        priority: 'normal',
        projectId: ptUuid('0', 1),
        responsibleUserId: USER_C,
        startDate: start,
        targetDate: future,
        progress: 50,
        estimatedHours: 12,
        createdBy: USER_A,
      },
      {
        id: ptUuid('2', 3),
        organizationId: ORG_A,
        folio: 'TSK-2026-0003',
        title: 'Instalar sensores de temperatura',
        taskType: 'project',
        origin: 'project',
        status: 'blocked',
        priority: 'high',
        projectId: ptUuid('0', 1),
        responsibleUserId: USER_A,
        blockedReason: 'Pendiente de compra de equipo.',
        targetDate: future,
        estimatedHours: 6,
        createdBy: USER_A,
      },
      {
        id: ptUuid('2', 4),
        organizationId: ORG_A,
        folio: 'TSK-2026-0004',
        title: 'Capacitar al personal en el nuevo control',
        taskType: 'project',
        origin: 'project',
        status: 'pending',
        priority: 'urgent',
        projectId: ptUuid('0', 1),
        responsibleUserId: USER_C,
        targetDate: past, // vencida
        estimatedHours: 4,
        createdBy: USER_A,
      },
      {
        id: ptUuid('2', 5),
        organizationId: ORG_A,
        folio: 'TSK-2026-0005',
        title: 'Levantar diagnóstico inicial',
        taskType: 'project',
        origin: 'project',
        status: 'completed',
        priority: 'normal',
        projectId: ptUuid('0', 1),
        responsibleUserId: USER_A,
        startDate: start,
        targetDate: new Date('2026-06-14T00:00:00.000Z'),
        closedAt: new Date('2026-06-14T00:00:00.000Z'),
        progress: 100,
        result: 'Diagnóstico completado y documentado.',
        estimatedHours: 10,
        actualHours: 11,
        createdBy: USER_A,
      },
      {
        id: ptUuid('2', 6),
        organizationId: ORG_A,
        folio: 'TSK-2026-0006',
        title: 'Revisar indicadores de calidad del mes',
        taskType: 'follow_up',
        origin: 'manual',
        status: 'pending',
        priority: 'normal',
        responsibleUserId: USER_A,
        targetDate: soon,
        estimatedHours: 2,
        createdBy: USER_A,
      },
      {
        id: ptUuid('2', 7),
        organizationId: ORG_A,
        folio: 'TSK-2026-0007',
        title: 'Seguimiento a análisis de recurrencia',
        taskType: 'other',
        origin: 'manual',
        status: 'under_review',
        priority: 'normal',
        responsibleUserId: USER_C,
        targetDate: future,
        progress: 80,
        createdBy: USER_A,
      },
    ],
  });

  await prisma.taskAssignment.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('3', 20),
        organizationId: ORG_A,
        taskId: ptUuid('2', 2),
        userId: USER_A,
        role: 'participant',
        addedBy: USER_A,
      },
    ],
  });

  // Dependencias finish-to-start: T2 depende de T1; T3 depende de T2.
  await prisma.taskDependency.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('3', 30),
        organizationId: ORG_A,
        fromTaskId: ptUuid('2', 1),
        toTaskId: ptUuid('2', 2),
        mandatory: true,
      },
      {
        id: ptUuid('3', 31),
        organizationId: ORG_A,
        fromTaskId: ptUuid('2', 2),
        toTaskId: ptUuid('2', 3),
        mandatory: false,
      },
    ],
  });

  await prisma.taskRelation.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('3', 40),
        organizationId: ORG_A,
        taskId: ptUuid('2', 1),
        relationType: 'project',
        targetId: ptUuid('0', 1),
        createdBy: USER_A,
      },
    ],
  });

  await prisma.taskComment.createMany({
    skipDuplicates: true,
    data: [
      {
        id: ptUuid('3', 50),
        organizationId: ORG_A,
        taskId: ptUuid('2', 2),
        author: USER_C,
        body: 'Avance del 50%, falta validar el turno nocturno.',
      },
    ],
  });

  await prisma.taskStatusHistory.createMany({
    skipDuplicates: true,
    data: [
      {
        organizationId: ORG_A,
        taskId: ptUuid('2', 1),
        event: 'task.created',
        toStatus: 'pending',
        actorUserId: USER_A,
      },
      {
        organizationId: ORG_A,
        taskId: ptUuid('2', 5),
        event: 'task.status',
        fromStatus: 'in_progress',
        toStatus: 'completed',
        actorUserId: USER_A,
      },
    ],
  });
  await prisma.projectStatusHistory.createMany({
    skipDuplicates: true,
    data: [
      {
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        event: 'project.created',
        toStatus: 'draft',
        actorUserId: USER_A,
      },
      {
        organizationId: ORG_A,
        projectId: ptUuid('0', 1),
        event: 'project.status',
        fromStatus: 'planned',
        toStatus: 'active',
        actorUserId: USER_A,
      },
    ],
  });

  // Contadores de folio para que las creaciones por UI continúen la numeración.
  await prisma.projectFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    create: { organizationId: ORG_A, year: 2026, lastSeq: 5 },
    update: { lastSeq: 5 },
  });
  await prisma.taskFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    create: { organizationId: ORG_A, year: 2026, lastSeq: 7 },
    update: { lastSeq: 7 },
  });
}

/** UUID determinista para la demo de auditorías (TASK-010). */
function auUuid(kind: '0' | '1' | '2' | '3' | '4' | '5', n: number): string {
  return `00000000-0000-4000-8000-00000a0${kind}${n.toString(16).padStart(4, '0')}`;
}

/**
 * AUDIT-004: importa (idempotente) el package ISO 9001:2015 como catálogo MAESTRO
 * mediante el importer de AUDIT-002, para que el primer Framework Package real esté
 * disponible en la plataforma/demo. Reutiliza la versión publicada si ya existe.
 */
async function seedFrameworkPackages(): Promise<void> {
  const res = await importFrameworkPackage(ISO_9001_2015_PACKAGE, {
    scope: 'master',
    createdBy: USER_A,
    sourceMetadata: ISO_9001_2015_SOURCE_METADATA,
  });
  console.log(`  · Framework maestro ISO 9001:2015 (${res.action}, v${res.versionNumber}).`);
}

/**
 * AUDIT-008: marco MAESTRO de DEMOSTRACIÓN con dos ediciones (rev-2015 → rev-2026)
 * para que la comparación de versiones (transition mapping) sea demostrable de
 * extremo a extremo. Idempotente (el importer reutiliza versiones ya publicadas).
 * NO es una norma real.
 */
async function seedFrameworkTransitionDemo(): Promise<void> {
  const v1 = await importFrameworkPackage(DEMO_TRANSITION_V1_PACKAGE, {
    scope: 'master',
    createdBy: USER_A,
  });
  const v2 = await importFrameworkPackage(DEMO_TRANSITION_V2_PACKAGE, {
    scope: 'master',
    createdBy: USER_A,
  });
  console.log(`  · Marco demo de transición (${v1.action} rev-2015, ${v2.action} rev-2026).`);
}

/**
 * Datos demo de auditorías (TASK-010). Idempotente (early-return por el primer
 * programa). Cubre programas, auditorías en varios estados, checklist con
 * snapshot inmutable desde la versión publicada, hallazgos y certificaciones.
 */
async function seedAudits(): Promise<void> {
  if (await prisma.auditProgram.findUnique({ where: { id: auUuid('0', 1) } })) return;

  const past = new Date('2026-07-01T00:00:00.000Z');
  const soon = new Date('2026-08-25T00:00:00.000Z');
  const future = new Date('2026-11-30T00:00:00.000Z');

  await prisma.auditProgram.createMany({
    skipDuplicates: true,
    data: [
      {
        id: auUuid('0', 1),
        organizationId: ORG_A,
        siteId: SITE_A,
        folio: 'PA-2026-0001',
        name: 'Programa anual de auditorías internas 2026',
        objective: 'Verificar el sistema de gestión de inocuidad.',
        year: 2026,
        frequency: 'annual',
        status: 'active',
        responsibleUserId: USER_C,
        createdBy: USER_A,
      },
      {
        id: auUuid('0', 2),
        organizationId: ORG_A,
        folio: 'PA-2026-0002',
        name: 'Programa de preparación FSSC 22000',
        year: 2026,
        frequency: 'custom',
        status: 'completed',
        responsibleUserId: USER_A,
        createdBy: USER_A,
      },
    ],
  });

  // Auditorías en varios estados.
  await prisma.audit.createMany({
    skipDuplicates: true,
    data: [
      {
        id: auUuid('1', 1),
        organizationId: ORG_A,
        folio: 'AUD-2026-0001',
        title: 'Auditoría interna HACCP — Planta Norte',
        auditType: 'internal',
        programId: auUuid('0', 1),
        siteId: SITE_A,
        objective: 'Evaluar controles HACCP.',
        scope: 'Recepción, proceso y almacenamiento.',
        criteria: 'Diagnóstico interno HACCP v1',
        status: 'in_progress',
        priority: 'high',
        plannedDate: soon,
        startedAt: past,
        leadAuditorUserId: USER_A,
        createdBy: USER_A,
      },
      {
        id: auUuid('1', 2),
        organizationId: ORG_A,
        folio: 'AUD-2026-0002',
        title: 'Auditoría de preparación FSSC 22000',
        auditType: 'readiness',
        programId: auUuid('0', 2),
        siteId: SITE_A,
        scope: 'Sistema completo.',
        criteria: 'FSSC 22000 v6',
        status: 'planned',
        priority: 'normal',
        plannedDate: future,
        leadAuditorUserId: USER_C,
        createdBy: USER_A,
      },
      {
        id: auUuid('1', 3),
        organizationId: ORG_A,
        folio: 'AUD-2026-0003',
        title: 'Auditoría de proveedor — Empaques',
        auditType: 'supplier',
        siteId: SITE_A,
        status: 'follow_up',
        priority: 'normal',
        plannedDate: past,
        leadAuditorUserId: USER_A,
        followUpRequired: true,
        createdBy: USER_A,
      },
      {
        id: auUuid('1', 4),
        organizationId: ORG_A,
        folio: 'AUD-2026-0004',
        title: 'Auditoría de proceso — Pasteurización (cerrada)',
        auditType: 'process',
        siteId: SITE_A,
        status: 'closed',
        priority: 'normal',
        plannedDate: new Date('2026-05-01T00:00:00.000Z'),
        endedAt: new Date('2026-05-05T00:00:00.000Z'),
        closedAt: new Date('2026-05-10T00:00:00.000Z'),
        leadAuditorUserId: USER_C,
        createdBy: USER_A,
      },
    ],
  });

  await prisma.auditTeamMember.createMany({
    skipDuplicates: true,
    data: [
      {
        id: auUuid('2', 900),
        organizationId: ORG_A,
        auditId: auUuid('1', 1),
        userId: USER_A,
        role: 'lead',
        addedBy: USER_A,
      },
      {
        id: auUuid('2', 901),
        organizationId: ORG_A,
        auditId: auUuid('1', 1),
        userId: USER_C,
        role: 'auditor',
        addedBy: USER_A,
      },
    ],
  });

  // Checklist con snapshot inmutable para AUD-2026-0001, desde la versión publicada.
  const version = await prisma.templateVersion.findFirst({
    where: { id: PRIV_VER_A },
    select: {
      id: true,
      versionNumber: true,
      frameworkId: true,
      framework: { select: { code: true, name: true } },
    },
  });
  if (version) {
    const requirements = await prisma.templateRequirement.findMany({
      where: { templateVersionId: version.id },
      orderBy: { position: 'asc' },
      include: { section: { select: { code: true, title: true } } },
    });
    const results = ['conforme', 'parcial', 'no_conforme', 'no_evaluado'];
    let i = 0;
    for (const r of requirements) {
      const snapId = auUuid('2', i + 1);
      await prisma.auditRequirementSnapshot.upsert({
        where: { id: snapId },
        create: {
          id: snapId,
          organizationId: ORG_A,
          auditId: auUuid('1', 1),
          frameworkId: version.frameworkId,
          frameworkCode: version.framework.code,
          frameworkName: version.framework.name,
          templateVersionId: version.id,
          versionNumber: version.versionNumber,
          sectionId: r.sectionId,
          sectionCode: r.section.code,
          sectionTitle: r.section.title,
          requirementId: r.id,
          requirementCode: r.code,
          requirementTitle: r.title,
          requirementText: r.description ?? null,
          isCritical: r.isCritical,
          sequence: i + 1,
          capturedBy: USER_A,
        },
        update: {},
      });
      await prisma.auditChecklistItem.upsert({
        where: { auditId_snapshotId: { auditId: auUuid('1', 1), snapshotId: snapId } },
        create: {
          id: auUuid('3', i + 1),
          organizationId: ORG_A,
          auditId: auUuid('1', 1),
          snapshotId: snapId,
          result: results[i % results.length]!,
          foundEvidence: i === 0 ? 'Registro de monitoreo de PCC del turno matutino.' : null,
          updatedBy: USER_A,
        },
        update: {},
      });
      i += 1;
    }
    await prisma.audit.update({
      where: { id: auUuid('1', 1) },
      data: {
        frameworkId: version.frameworkId,
        templateVersionId: version.id,
        normVersionLabel: `${version.framework.code} v${version.versionNumber}`,
      },
    });
  }

  // Hallazgos.
  await prisma.auditFinding.createMany({
    skipDuplicates: true,
    data: [
      {
        id: auUuid('4', 1),
        organizationId: ORG_A,
        folio: 'HAL-2026-0001',
        auditId: auUuid('1', 1),
        siteId: SITE_A,
        title: 'Límites críticos sin evidencia de validación',
        description: 'No se encontró registro de validación de límites críticos del PCC.',
        objectiveEvidence: 'Ausencia de registro en el expediente del PCC-1.',
        requirementBreached: 'R2 · Control de peligros',
        classification: 'major_nc',
        severity: 'high',
        responsibleUserId: USER_A,
        committedDate: future,
        status: 'open',
        detectedAt: past,
        createdBy: USER_A,
      },
      {
        id: auUuid('4', 2),
        organizationId: ORG_A,
        folio: 'HAL-2026-0002',
        auditId: auUuid('1', 1),
        siteId: SITE_A,
        title: 'Higiene del personal: capacitación incompleta',
        classification: 'minor_nc',
        severity: 'medium',
        responsibleUserId: USER_C,
        committedDate: soon,
        status: 'capa_open',
        capaId: capaUuid('0', 2),
        detectedAt: past,
        createdBy: USER_A,
      },
      {
        id: auUuid('4', 3),
        organizationId: ORG_A,
        folio: 'HAL-2026-0003',
        auditId: auUuid('1', 3),
        title: 'Oportunidad de mejora en trazabilidad',
        classification: 'observation',
        severity: 'low',
        status: 'closed',
        closedAt: past,
        createdBy: USER_A,
      },
    ],
  });
  await prisma.auditFindingRelation.createMany({
    skipDuplicates: true,
    data: [
      {
        id: auUuid('5', 800),
        organizationId: ORG_A,
        findingId: auUuid('4', 2),
        relationType: 'capa',
        targetId: capaUuid('0', 2),
        createdBy: USER_A,
      },
    ],
  });
  await prisma.auditFollowUp.createMany({
    skipDuplicates: true,
    data: [
      {
        id: auUuid('5', 810),
        organizationId: ORG_A,
        findingId: auUuid('4', 2),
        status: 'capa_open',
        capaId: capaUuid('0', 2),
        createdBy: USER_A,
      },
    ],
  });

  // Certificaciones (datos demo ficticios).
  await prisma.organizationCertification.createMany({
    skipDuplicates: true,
    data: [
      {
        id: auUuid('5', 1),
        organizationId: ORG_A,
        siteId: SITE_A,
        schemeName: 'FSSC 22000',
        version: '6',
        certifierName: 'Organismo demo',
        status: 'active',
        lastAuditDate: new Date('2026-02-01T00:00:00.000Z'),
        nextAuditDate: future,
        expiryDate: new Date('2027-02-01T00:00:00.000Z'),
        createdBy: USER_A,
      },
      {
        id: auUuid('5', 2),
        organizationId: ORG_A,
        schemeName: 'ISO 9001',
        version: '2015',
        status: 'next_audit',
        nextAuditDate: soon,
        createdBy: USER_A,
      },
    ],
  });

  // Contadores de folio para que la creación por UI continúe.
  await prisma.auditProgramFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    create: { organizationId: ORG_A, year: 2026, lastSeq: 2 },
    update: { lastSeq: 2 },
  });
  await prisma.auditFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    create: { organizationId: ORG_A, year: 2026, lastSeq: 4 },
    update: { lastSeq: 4 },
  });
  await prisma.auditFindingFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    create: { organizationId: ORG_A, year: 2026, lastSeq: 3 },
    update: { lastSeq: 3 },
  });
}

// UUID determinista para eventos de calidad / KPI (familia 'b', hex válido).
function qeUuid(kind: '1' | '2' | '3' | '4' | '5', n: number): string {
  return `00000000-0000-4000-8000-0000000b${kind}${n.toString(16).padStart(3, '0')}`;
}

/**
 * TASK-011 — Siembra eventos de calidad NATIVOS, catálogos, KPI y una regla de
 * alerta, para demostrar KPI/Pareto/tendencias/estadística/calidad sobre datos
 * capturados una sola vez. Idempotente. Los datos de otros módulos NO se copian:
 * la analítica los agrega en vivo.
 */
async function seedEventsAndKpis(): Promise<void> {
  if (await prisma.qualityEvent.findUnique({ where: { id: qeUuid('1', 1) } })) return;

  // Categorías de clasificación.
  await prisma.qualityEventCategory.createMany({
    skipDuplicates: true,
    data: [
      {
        id: qeUuid('2', 1),
        organizationId: ORG_A,
        code: 'CONTAM',
        name: 'Contaminación',
        sortOrder: 1,
        createdBy: USER_A,
      },
      {
        id: qeUuid('2', 2),
        organizationId: ORG_A,
        code: 'EMPAQUE',
        name: 'Empaque',
        sortOrder: 2,
        createdBy: USER_A,
      },
      {
        id: qeUuid('2', 3),
        organizationId: ORG_A,
        code: 'ETIQ',
        name: 'Etiquetado',
        sortOrder: 3,
        createdBy: USER_A,
      },
    ],
  });

  // Catálogos ligeros (para dropdowns).
  await prisma.qualityCatalogValue.createMany({
    skipDuplicates: true,
    data: [
      { id: qeUuid('3', 1), organizationId: ORG_A, kind: 'area', name: 'Producción', sortOrder: 1 },
      { id: qeUuid('3', 2), organizationId: ORG_A, kind: 'area', name: 'Almacén', sortOrder: 2 },
      { id: qeUuid('3', 3), organizationId: ORG_A, kind: 'process', name: 'Llenado', sortOrder: 1 },
      {
        id: qeUuid('3', 4),
        organizationId: ORG_A,
        kind: 'process',
        name: 'Etiquetado',
        sortOrder: 2,
      },
      { id: qeUuid('3', 5), organizationId: ORG_A, kind: 'process', name: 'Sellado', sortOrder: 3 },
      { id: qeUuid('3', 6), organizationId: ORG_A, kind: 'shift', name: 'Matutino', sortOrder: 1 },
      {
        id: qeUuid('3', 7),
        organizationId: ORG_A,
        kind: 'shift',
        name: 'Vespertino',
        sortOrder: 2,
      },
    ],
  });

  // Eventos nativos: distribuidos en el año, con dimensiones y métricas. Uno de
  // ellos referencia una acción CAPA para demostrar la deduplicación en vivo.
  const D = (s: string) => new Date(`${s}T00:00:00.000Z`);
  type EvSeed = {
    n: number;
    title: string;
    type: string;
    date: string;
    sev: string;
    status: string;
    cat?: number;
    area: string;
    process: string;
    machine?: string;
    shift: string;
    qty?: number;
    cost?: number;
    dur?: number;
    units?: number;
    sourceType?: string;
    sourceId?: string;
  };
  const evs: EvSeed[] = [
    {
      n: 1,
      title: 'Material extraño en línea',
      type: 'nonconforming',
      date: '2026-01-12',
      sev: 'high',
      status: 'closed',
      cat: 1,
      area: 'Producción',
      process: 'Llenado',
      machine: 'Llenadora 1',
      shift: 'Matutino',
      qty: 120,
      cost: 4200,
      dur: 3,
      units: 5000,
    },
    {
      n: 2,
      title: 'Sello deficiente',
      type: 'deviation',
      date: '2026-01-20',
      sev: 'medium',
      status: 'closed',
      cat: 2,
      area: 'Producción',
      process: 'Sellado',
      machine: 'Selladora 2',
      shift: 'Vespertino',
      qty: 60,
      cost: 900,
      dur: 1.5,
      units: 5200,
    },
    {
      n: 3,
      title: 'Etiqueta ilegible',
      type: 'nonconforming',
      date: '2026-02-05',
      sev: 'low',
      status: 'in_progress',
      cat: 3,
      area: 'Producción',
      process: 'Etiquetado',
      machine: 'Etiquetadora 1',
      shift: 'Matutino',
      qty: 30,
      cost: 300,
      dur: 1,
      units: 4800,
    },
    {
      n: 4,
      title: 'Contaminación por condensado',
      type: 'incident',
      date: '2026-02-18',
      sev: 'critical',
      status: 'closed',
      cat: 1,
      area: 'Producción',
      process: 'Llenado',
      machine: 'Llenadora 1',
      shift: 'Matutino',
      qty: 200,
      cost: 8100,
      dur: 6,
      units: 5100,
    },
    {
      n: 5,
      title: 'Queja por empaque dañado',
      type: 'complaint',
      date: '2026-03-03',
      sev: 'medium',
      status: 'open',
      cat: 2,
      area: 'Almacén',
      process: 'Sellado',
      shift: 'Vespertino',
      qty: 45,
      cost: 1200,
      dur: 2,
      units: 5300,
    },
    {
      n: 6,
      title: 'Peso fuera de especificación',
      type: 'deviation',
      date: '2026-03-14',
      sev: 'high',
      status: 'in_progress',
      cat: 1,
      area: 'Producción',
      process: 'Llenado',
      machine: 'Llenadora 2',
      shift: 'Vespertino',
      qty: 90,
      cost: 2600,
      dur: 2.5,
      units: 4900,
    },
    {
      n: 7,
      title: 'Etiqueta con lote incorrecto',
      type: 'noncompliance',
      date: '2026-03-27',
      sev: 'high',
      status: 'closed',
      cat: 3,
      area: 'Producción',
      process: 'Etiquetado',
      machine: 'Etiquetadora 1',
      shift: 'Matutino',
      qty: 75,
      cost: 1500,
      dur: 2,
      units: 5000,
    },
    {
      n: 8,
      title: 'Fuga en llenadora',
      type: 'failure',
      date: '2026-04-08',
      sev: 'high',
      status: 'open',
      cat: 1,
      area: 'Producción',
      process: 'Llenado',
      machine: 'Llenadora 1',
      shift: 'Matutino',
      qty: 110,
      cost: 3400,
      dur: 4,
      units: 4700,
    },
    {
      n: 9,
      title: 'Sellado intermitente',
      type: 'deviation',
      date: '2026-04-22',
      sev: 'medium',
      status: 'in_progress',
      cat: 2,
      area: 'Producción',
      process: 'Sellado',
      machine: 'Selladora 2',
      shift: 'Vespertino',
      qty: 50,
      cost: 800,
      dur: 1.5,
      units: 5100,
    },
    {
      n: 10,
      title: 'Observación de mejora en etiquetado',
      type: 'improvement',
      date: '2026-05-06',
      sev: 'low',
      status: 'open',
      cat: 3,
      area: 'Producción',
      process: 'Etiquetado',
      shift: 'Matutino',
      qty: 0,
      cost: 0,
      dur: 0.5,
      units: 5000,
    },
    {
      n: 11,
      title: 'Contaminación cruzada sospechada',
      type: 'incident',
      date: '2026-05-19',
      sev: 'critical',
      status: 'in_progress',
      cat: 1,
      area: 'Producción',
      process: 'Llenado',
      machine: 'Llenadora 2',
      shift: 'Vespertino',
      qty: 160,
      cost: 6200,
      dur: 5,
      units: 4800,
    },
    {
      n: 12,
      title: 'Empaque con folio duplicado (enlazado a CAPA)',
      type: 'nonconforming',
      date: '2026-06-02',
      sev: 'medium',
      status: 'open',
      cat: 2,
      area: 'Almacén',
      process: 'Sellado',
      shift: 'Vespertino',
      qty: 40,
      cost: 700,
      dur: 1,
      units: 5200,
      sourceType: 'capa_action',
      sourceId: capaUuid('1', 3),
    },
  ];

  await prisma.qualityEvent.createMany({
    skipDuplicates: true,
    data: evs.map((e) => ({
      id: qeUuid('1', e.n),
      organizationId: ORG_A,
      siteId: SITE_A,
      folio: `EVT-2026-${String(e.n).padStart(4, '0')}`,
      title: e.title,
      eventType: e.type,
      eventDate: D(e.date),
      severity: e.sev,
      status: e.status,
      categoryId: e.cat ? qeUuid('2', e.cat) : null,
      area: e.area,
      process: e.process,
      machineText: e.machine ?? null,
      shiftText: e.shift,
      quantityAffected: e.qty ?? null,
      cost: e.cost ?? null,
      durationHours: e.dur ?? null,
      unitsProduced: e.units ?? null,
      responsibleUserId: e.n % 2 === 0 ? USER_C : USER_A,
      sourceType: e.sourceType ?? null,
      sourceId: e.sourceId ?? null,
      createdBy: USER_A,
    })),
  });

  await prisma.qualityEventFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    create: { organizationId: ORG_A, year: 2026, lastSeq: evs.length },
    update: { lastSeq: evs.length },
  });

  // Definiciones de KPI (códigos KPI-000n) + contador.
  await prisma.kpiDefinition.createMany({
    skipDuplicates: true,
    data: [
      {
        id: qeUuid('4', 1),
        organizationId: ORG_A,
        code: 'KPI-0001',
        name: 'No conformidades por mes',
        source: 'quality_events',
        measure: 'count',
        period: 'monthly',
        target: 3,
        warningThreshold: 4,
        criticalThreshold: 6,
        desiredDirection: 'lower',
        status: 'active',
        createdBy: USER_A,
      },
      {
        id: qeUuid('4', 2),
        organizationId: ORG_A,
        code: 'KPI-0002',
        name: 'Costo de calidad mensual',
        source: 'quality_events',
        measure: 'sum',
        measureField: 'cost',
        period: 'monthly',
        unit: 'MXN',
        target: 3000,
        warningThreshold: 5000,
        criticalThreshold: 8000,
        desiredDirection: 'lower',
        status: 'active',
        createdBy: USER_A,
      },
      {
        id: qeUuid('4', 3),
        organizationId: ORG_A,
        code: 'KPI-0003',
        name: '% de eventos cerrados',
        source: 'quality_events',
        measure: 'compliance',
        period: 'monthly',
        unit: '%',
        target: 80,
        warningThreshold: 70,
        criticalThreshold: 50,
        desiredDirection: 'higher',
        status: 'active',
        createdBy: USER_A,
      },
    ],
  });
  await prisma.kpiFolioCounter.upsert({
    where: { organizationId: ORG_A },
    create: { organizationId: ORG_A, lastSeq: 3 },
    update: { lastSeq: 3 },
  });

  // Regla de alerta interna: procesos con recurrencia alta.
  await prisma.qualityAlertRule.createMany({
    skipDuplicates: true,
    data: [
      {
        id: qeUuid('5', 1),
        organizationId: ORG_A,
        name: 'Recurrencia por proceso',
        ruleType: 'recurrence',
        severity: 'warning',
        config: { dimension: 'process', minOccurrences: 4 },
        active: true,
        createdBy: USER_A,
      },
    ],
  });
}

// --- Estudio de datos demo (CORE-ALIGN-003 Fase 6) ---------------------------
// EST-2026-0001: mediciones de una pieza vs. su nominal, con dimensiones para
// Pareto/tendencia/comparación. `desviacion_pct` es una VARIABLE CALCULADA
// (no se almacena; se computa al leer). Idempotente: si ya existe, no hace nada.

const STUDY_ID = '00000000-0000-4000-8000-0000000e5001';
const DATASET_ID = '00000000-0000-4000-8000-0000000e5002';

async function seedDataStudy(): Promise<void> {
  const existing = await prisma.dataStudy.findFirst({
    where: { organizationId: ORG_A, folio: 'EST-2026-0001' },
    select: { id: true },
  });
  if (existing) return;

  // Contador de folios: deja EST-2026-0001 tomado (el siguiente será 0002).
  await prisma.dataStudyFolioCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    create: { organizationId: ORG_A, year: 2026, lastSeq: 1 },
    update: {},
  });

  await prisma.dataStudy.create({
    data: {
      id: STUDY_ID,
      organizationId: ORG_A,
      siteId: SITE_A,
      folio: 'EST-2026-0001',
      title: 'Desviación dimensional de pieza P-100',
      objective: 'Analizar la desviación de la medida real contra el nominal por turno y máquina.',
      question: '¿La desviación se concentra en algún turno, máquina o proveedor?',
      responsibleUserId: USER_A,
      sourceType: 'independent',
      status: 'data_loaded',
      createdBy: USER_A,
    },
  });

  const vars = [
    { key: 'fecha', label: 'Fecha', varType: 'temporal', calculated: false },
    { key: 'pieza', label: 'Pieza', varType: 'categorical', calculated: false },
    { key: 'medida_nominal', label: 'Medida nominal (mm)', varType: 'numeric', calculated: false },
    { key: 'medida_real', label: 'Medida real (mm)', varType: 'numeric', calculated: false },
    { key: 'turno', label: 'Turno', varType: 'categorical', calculated: false },
    { key: 'operador', label: 'Operador', varType: 'categorical', calculated: false },
    { key: 'maquina', label: 'Máquina', varType: 'categorical', calculated: false },
    { key: 'proveedor', label: 'Proveedor', varType: 'categorical', calculated: false },
    { key: 'lote_material', label: 'Lote de material', varType: 'text', calculated: false },
    { key: 'temperatura', label: 'Temperatura (°C)', varType: 'numeric', calculated: false },
  ] as const;

  // Genera ~40 observaciones deterministas (sin aleatoriedad) entre ene–mar 2026.
  const turnos = ['A', 'B', 'C'];
  const maquinas = ['M1', 'M2', 'M3'];
  const operadores = ['Ana', 'Beto', 'Caro', 'Diego'];
  const proveedores = ['Acme', 'Bolt', 'Cyl'];
  const N = 40;
  const start = Date.UTC(2026, 0, 5);
  const rows: Record<string, string>[] = [];
  for (let i = 0; i < N; i += 1) {
    const iso = new Date(start + i * 2 * 86400000).toISOString().slice(0, 10);
    const maquina = maquinas[i % 3]!;
    const turno = turnos[i % 3]!;
    // Desviación base -0.6..+0.6 mm; M3 sesga alto; dos atípicos controlados.
    let real = 10 + (((i * 7) % 13) - 6) / 10;
    if (maquina === 'M3') real += 0.5;
    if (i === 17) real = 12.4;
    if (i === 33) real = 8.2;
    rows.push({
      fecha: iso,
      pieza: `P-${100 + i}`,
      medida_nominal: '10',
      medida_real: real.toFixed(2),
      turno,
      operador: operadores[i % 4]!,
      maquina,
      proveedor: proveedores[i % 3]!,
      lote_material: `L-2026-${String(100 + (i % 12)).padStart(3, '0')}`,
      temperatura: (20 + ((i * 3) % 9)).toFixed(1),
    });
  }

  await prisma.studyDataset.create({
    data: {
      id: DATASET_ID,
      organizationId: ORG_A,
      studyId: STUDY_ID,
      version: 1,
      name: 'Mediciones ene–mar 2026',
      sourceKind: 'csv',
      fileName: 'mediciones-p100.csv',
      fileChecksum: 'seed-est-2026-0001-v1',
      fileSize: rows.length * 64,
      rowCount: rows.length,
      columnCount: vars.length,
      createdBy: USER_A,
    },
  });

  await prisma.studyVariable.createMany({
    skipDuplicates: true,
    data: vars.map((v, i) => ({
      organizationId: ORG_A,
      datasetId: DATASET_ID,
      columnKey: v.key,
      label: v.label,
      varType: v.varType,
      position: i,
      calculated: false,
    })),
  });
  // Variable CALCULADA: Desviación % = ((real - nominal)/nominal)*100.
  await prisma.studyVariable.create({
    data: {
      organizationId: ORG_A,
      datasetId: DATASET_ID,
      columnKey: 'desviacion_pct',
      label: 'Desviación %',
      varType: 'numeric',
      position: vars.length,
      calculated: true,
      formula: deviationPercentFormula('medida_real', 'medida_nominal') as unknown as object,
    },
  });

  await prisma.studyRow.createMany({
    data: rows.map((values, i) => ({
      organizationId: ORG_A,
      datasetId: DATASET_ID,
      rowIndex: i,
      values: values as object,
    })),
  });

  await prisma.dataStudyHistory.create({
    data: {
      organizationId: ORG_A,
      studyId: STUDY_ID,
      event: 'study.seeded',
      actorUserId: USER_A,
      detail: `${rows.length} filas · ${vars.length + 1} columnas (1 calculada)`,
    },
  });
}

/**
 * HACCP-001 — Plan HACCP demo (PL-HACCP-001) para «selección y empaque de huevo fresco» en
 * Alimentos Demo A. Vigente (v1.0), con equipo (líder) y PPR/documentos referenciando fuentes
 * reales (PRO-01, PR-CA-004, PR-CA-003) con su versión exacta sellada. Producto terminado y
 * materias primas quedan PENDIENTES: aún no existen fichas de especificación en el seed (no se
 * inventan, §55). Idempotente por id fijo.
 */
async function seedHaccp(): Promise<void> {
  const PLAN = '00000000-0000-4000-8000-00000000ac01';
  const VERSION = '00000000-0000-4000-8000-00000000ac02';
  const exists = await prisma.haccpPlan.findUnique({ where: { id: PLAN } });
  if (exists) return;

  // Fuentes reales (por código) con su versión publicada vigente.
  const byCode = async (code: string) => {
    const doc = await prisma.document.findFirst({
      where: { organizationId: ORG_A, code },
      select: { id: true, code: true, title: true, documentType: true },
    });
    if (!doc) return null;
    const version = await prisma.documentVersion.findFirst({
      where: { organizationId: ORG_A, documentId: doc.id, status: 'published', isCurrent: true },
      select: { id: true, label: true, status: true, publishedAt: true },
    });
    return { doc, version };
  };
  const limpieza = await byCode('PRO-01');
  const proveedores = await byCode('PR-CA-004');
  const aceptacionMp = await byCode('PR-CA-003');

  await prisma.haccpPlan.create({
    data: {
      id: PLAN,
      organizationId: ORG_A,
      siteId: SITE_A,
      code: 'PL-HACCP-001',
      title: 'Plan HACCP para selección y empaque de huevo fresco',
      description:
        'Plan HACCP del proceso de recepción, selección, clasificación y empaque de huevo fresco.',
      scope:
        'Aplica a la recepción, selección, ovoscopía, clasificación por peso y empaque de huevo fresco de gallina en la planta de Alimentos Demo A.',
      status: 'published',
      currentVersionId: null,
      responsibleUserId: USER_A,
      nextReviewAt: new Date('2027-01-31T00:00:00.000Z'),
      createdBy: USER_A,
    },
  });
  await prisma.haccpPlanCodeCounter.upsert({
    where: { organizationId: ORG_A },
    create: { organizationId: ORG_A, lastSeq: 1 },
    update: { lastSeq: 1 },
  });
  await prisma.haccpPlanVersion.create({
    data: {
      id: VERSION,
      organizationId: ORG_A,
      planId: PLAN,
      major: 1,
      minor: 0,
      versionLabel: 'v1.0',
      status: 'published',
      isCurrent: true,
      scope: 'Recepción, selección, ovoscopía, clasificación y empaque de huevo fresco.',
      productProcess: 'Huevo fresco de gallina — selección y empaque',
      // HACCP-CORE-DATA-GAPS §D — uso previsto DEMO (razonable para huevo fresco; sin inventar
      // población vulnerable ni instrucciones regulatorias, §D3).
      intendedUse: 'Huevo fresco para consumo tras cocción; empaque para venta al detalle.',
      intendedConsumer: 'Público general.',
      usageConditions: 'Requiere cocción completa antes del consumo; conservar en refrigeración.',
      distributionConditions: 'Distribución y almacenamiento en cadena de frío.',
      preparationOrHandling: 'Cocción completa antes de consumir.',
      createdBy: USER_A,
      publishedAt: new Date('2026-08-01T00:00:00.000Z'),
    },
  });
  // Enlaza el puntero a la versión vigente (FK circular: se hace tras crear la versión).
  await prisma.haccpPlan.update({
    where: { id: PLAN },
    data: { currentVersionId: VERSION },
  });

  // Equipo HACCP (líder + operación + mantenimiento externo).
  const team = [
    {
      userId: USER_A,
      externalName: null,
      area: 'Calidad',
      jobTitle: 'Jefe de Aseguramiento de Calidad',
      haccpRole: 'Líder HACCP',
      responsibility: 'Coordinar el equipo y validar el plan.',
      trainingSummary: 'HACCP nivel avanzado (2025).',
      isLeader: true,
      sortOrder: 0,
    },
    {
      userId: USER_C,
      externalName: null,
      area: 'Producción',
      jobTitle: 'Supervisor de Empaque',
      haccpRole: 'Producción / Operación',
      responsibility: 'Aportar el conocimiento del proceso de empaque.',
      trainingSummary: 'HACCP básico (2025).',
      isLeader: false,
      sortOrder: 1,
    },
    {
      userId: null,
      externalName: 'Ing. Mantenimiento (externo)',
      area: 'Mantenimiento',
      jobTitle: 'Asesor de Mantenimiento',
      haccpRole: 'Mantenimiento',
      responsibility: 'Verificar equipos e infraestructura.',
      trainingSummary: null,
      isLeader: false,
      sortOrder: 2,
    },
  ];
  for (const t of team) {
    await prisma.haccpTeamMember.create({
      data: { organizationId: ORG_A, planVersionId: VERSION, ...t },
    });
  }

  // Referencias de fuente: PPR (limpieza, proveedores) + documento soporte (aceptación MP).
  const refs: {
    kind: string;
    src: Awaited<ReturnType<typeof byCode>>;
    category: string | null;
    sort: number;
  }[] = [
    { kind: 'prerequisite', src: limpieza, category: 'Limpieza y desinfección', sort: 0 },
    { kind: 'prerequisite', src: proveedores, category: 'Proveedores', sort: 1 },
    { kind: 'document', src: aceptacionMp, category: null, sort: 2 },
  ];
  for (const r of refs) {
    if (!r.src) continue;
    await prisma.haccpSourceReference.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        referenceKind: r.kind,
        sourceType: r.src.doc.documentType === 'program' ? 'program' : 'document',
        sourceDocumentId: r.src.doc.id,
        sourceVersionId: r.src.version?.id ?? null,
        category: r.category,
        sortOrder: r.sort,
        sourceCodeSnapshot: r.src.doc.code,
        sourceTitleSnapshot: r.src.doc.title,
        sourceVersionLabelSnapshot: r.src.version?.label ?? null,
        sourceStatusSnapshot: r.src.version?.status ?? null,
        sourcePublishedAtSnapshot: r.src.version?.publishedAt ?? null,
      },
    });
  }

  // HACCP-002 — diagrama de flujo demo (huevo fresco) con rama de producto no conforme.
  const stepDefs: { key: string; name: string; type: string; area?: string }[] = [
    { key: 'recep', name: 'Recepción de huevo', type: 'process', area: 'Recepción' },
    { key: 'almtmp', name: 'Almacenamiento temporal', type: 'storage', area: 'Almacén' },
    {
      key: 'insp',
      name: 'Selección / inspección (ovoscopía)',
      type: 'inspection',
      area: 'Producción',
    },
    { key: 'pnc', name: 'Separación de producto no conforme', type: 'output', area: 'Calidad' },
    { key: 'clasif', name: 'Clasificación por peso', type: 'process', area: 'Producción' },
    { key: 'empaque', name: 'Empaque', type: 'process', area: 'Producción' },
    { key: 'loteo', name: 'Identificación / loteado', type: 'process', area: 'Producción' },
    {
      key: 'almpt',
      name: 'Almacenamiento de producto terminado',
      type: 'storage',
      area: 'Almacén',
    },
    { key: 'despacho', name: 'Despacho', type: 'transport', area: 'Logística' },
  ];
  const stepId: Record<string, string> = {};
  let seq = 0;
  for (const s of stepDefs) {
    const logical = randomUUID();
    stepId[s.key] = logical;
    await prisma.haccpProcessStep.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        processStepId: logical,
        stepType: s.type,
        name: s.name,
        area: s.area ?? null,
        sequence: seq++,
      },
    });
  }
  const conns: { from: string; to: string; type: string; label?: string }[] = [
    { from: 'recep', to: 'almtmp', type: 'sequence' },
    { from: 'almtmp', to: 'insp', type: 'sequence' },
    { from: 'insp', to: 'clasif', type: 'conditional', label: 'Conforme' },
    { from: 'insp', to: 'pnc', type: 'reject', label: 'No conforme' },
    { from: 'clasif', to: 'empaque', type: 'sequence' },
    { from: 'empaque', to: 'loteo', type: 'sequence' },
    { from: 'loteo', to: 'almpt', type: 'sequence' },
    { from: 'almpt', to: 'despacho', type: 'sequence' },
  ];
  let cseq = 0;
  for (const c of conns) {
    await prisma.haccpProcessConnection.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        fromStepId: stepId[c.from]!,
        toStepId: stepId[c.to]!,
        connectionType: c.type,
        label: c.label ?? null,
        sequence: cseq++,
      },
    });
  }

  // HACCP-PROCESS-EXPANSION — entradas de Recepción y salidas/destinos de Selección (demo
  // operativo §G/§H). No se afirman peligros desde el seed sin fichas reales.
  const recepInputs: { name: string; inputType: string }[] = [
    { name: 'Huevo', inputType: 'raw_material' },
    { name: 'Cono de pulpa moldeada', inputType: 'packaging_material' },
    { name: 'Caja plástica', inputType: 'reusable_material' },
    { name: 'Tarima plástica', inputType: 'reusable_material' },
  ];
  let inSeq = 0;
  for (const inp of recepInputs) {
    await prisma.haccpProcessInput.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        processStepId: stepId['recep']!,
        inputLogicalId: randomUUID(),
        name: inp.name,
        inputType: inp.inputType,
        sourceType: 'supplier',
        sortOrder: inSeq++,
      },
    });
  }

  // Salidas de Selección (insp) con sus destinos (subproductos y rutas secundarias §F/§H).
  const outputDefs: {
    name: string;
    outputType: string;
    destinations: { type: string; step?: string; external?: string; label?: string }[];
  }[] = [
    {
      name: 'Huevo conforme',
      outputType: 'conforming_product',
      destinations: [{ type: 'next_process_step', step: 'clasif', label: 'Conforme' }],
    },
    {
      name: 'Huevo chico',
      outputType: 'byproduct',
      destinations: [
        { type: 'bulk_sale', external: 'Venta a granel' },
        { type: 'supplier_return', external: 'Devolución a proveedor' },
      ],
    },
    {
      name: 'Huevo fisurado',
      outputType: 'byproduct',
      destinations: [
        { type: 'external_processing', external: 'Procesamiento externo / huevo líquido' },
      ],
    },
    {
      name: 'Huevo roto',
      outputType: 'waste',
      destinations: [{ type: 'waste_disposal', external: 'Desecho / disposición' }],
    },
  ];
  let outSeq = 0;
  for (const o of outputDefs) {
    const outputLogicalId = randomUUID();
    await prisma.haccpProcessOutput.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        processStepId: stepId['insp']!,
        outputLogicalId,
        name: o.name,
        outputType: o.outputType,
        sortOrder: outSeq++,
      },
    });
    let dSeq = 0;
    for (const d of o.destinations) {
      await prisma.haccpProcessOutputDestination.create({
        data: {
          organizationId: ORG_A,
          planVersionId: VERSION,
          outputLogicalId,
          destinationLogicalId: randomUUID(),
          destinationType: d.type,
          destinationProcessStepId: d.step ? (stepId[d.step] ?? null) : null,
          destinationExternalText: d.external ?? null,
          label: d.label ?? null,
          sortOrder: dSeq++,
        },
      });
    }
  }

  // HACCP-003 — matriz de riesgo por defecto (1-5, umbral 8) + peligros de PROCESO demo.
  // Materias primas: sin fichas reales → sin peligros de MP (no se inventan, §54).
  const THRESHOLD = 8;
  await prisma.haccpRiskMatrixConfig.create({
    data: {
      organizationId: ORG_A,
      planVersionId: VERSION,
      probabilityScale: [
        { value: 1, label: 'Remota' },
        { value: 2, label: 'Baja' },
        { value: 3, label: 'Media' },
        { value: 4, label: 'Alta' },
        { value: 5, label: 'Muy alta' },
      ],
      severityScale: [
        { value: 1, label: 'Menor' },
        { value: 2, label: 'Moderada' },
        { value: 3, label: 'Seria' },
        { value: 4, label: 'Grave' },
        { value: 5, label: 'Crítica' },
      ],
      scoreFormula: 'multiply',
      significanceThreshold: THRESHOLD,
    },
  });
  const hazardDefs: {
    step: string;
    type: string;
    name: string;
    p: number;
    s: number;
    control?: string;
  }[] = [
    {
      step: 'recep',
      type: 'biological',
      name: 'Salmonella spp.',
      p: 4,
      s: 5,
      control: 'Carta garantía del proveedor y cadena de frío controlada.',
    },
    {
      step: 'recep',
      type: 'chemical',
      name: 'Sustancias químicas (residuos veterinarios)',
      p: 2,
      s: 4,
      control: 'Programa de proveedores aprobados (PR-CA-004).',
    },
    { step: 'recep', type: 'physical', name: 'Cuerpos extraños', p: 2, s: 2 },
    {
      step: 'insp',
      type: 'biological',
      name: 'Contaminación cruzada por huevo roto/sucio',
      p: 3,
      s: 4,
      control: 'Ovoscopía y separación de producto no conforme.',
    },
    { step: 'insp', type: 'physical', name: 'Fragmentos de cascarón', p: 3, s: 2 },
    {
      step: 'empaque',
      type: 'physical',
      name: 'Contaminación física (plástico/metal)',
      p: 2,
      s: 3,
    },
    {
      step: 'empaque',
      type: 'biological',
      name: 'Contaminación cruzada',
      p: 2,
      s: 4,
      control: 'Limpieza y desinfección (PRO-01) e higiene del personal.',
    },
  ];
  const hazardLogicalByName: Record<string, string> = {};
  for (const h of hazardDefs) {
    const score = h.p * h.s;
    const logical = randomUUID();
    hazardLogicalByName[h.name] = logical;
    await prisma.haccpHazard.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        hazardLogicalId: logical,
        sourceType: 'process_step',
        processStepId: stepId[h.step]!,
        contextType: 'step',
        hazardType: h.type,
        name: h.name,
        probability: h.p,
        severity: h.s,
        riskScore: score,
        isSignificant: score >= THRESHOLD,
        significanceSource: 'calculated',
        existingControlMeasure: h.control ?? null,
        createdBy: USER_A,
      },
    });
  }

  // HACCP-004 — evalúa UN peligro significativo (Salmonella en recepción) como PPRO con su plan
  // de control; los demás quedan PENDIENTES (§43/§44). No se inventan límites críticos (§33).
  const salmonellaLogical = hazardLogicalByName['Salmonella spp.'];
  if (salmonellaLogical) {
    const measureLogical = randomUUID();
    await prisma.haccpControlAssessment.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        controlMeasureLogicalId: measureLogical,
        hazardLogicalId: salmonellaLogical,
        // HACCP-CONTROL-TREE-P1-P8: árbol real. Camino P1 Sí → P2 Sí → P6 No → P7 Sí → P8 No = PPRO
        // (idéntico al plan real de referencia). El texto de cada pregunta se guarda como evidencia.
        methodKey: 'iso22000-p1p8',
        methodVersion: '1',
        classification: 'ppro',
        classificationSource: 'calculated',
        justification:
          'Se pueden establecer criterios/límites pero no correcciones inmediatas al fallar la medida; se gestiona como PPRO.',
        answers: [
          {
            questionId: 'P1',
            questionText:
              '¿El grado de control aplicado a esta medida es suficientemente riguroso?',
            answer: 'yes',
          },
          {
            questionId: 'P2',
            questionText:
              '¿Ha sido la medida de control diseñada específicamente para eliminar o reducir a un nivel aceptable la presencia del peligro?',
            answer: 'yes',
          },
          {
            questionId: 'P6',
            questionText: '¿Se garantiza la inocuidad aún cuando la medida de control falle?',
            answer: 'no',
          },
          {
            questionId: 'P7',
            questionText: 'Para esta medida de control, ¿se pueden establecer límites críticos?',
            answer: 'yes',
          },
          {
            questionId: 'P8',
            questionText:
              '¿Se pueden realizar correcciones de manera inmediata cuando falla la medida de control?',
            answer: 'no',
          },
        ],
        status: 'complete',
        createdBy: USER_A,
      },
    });
    await prisma.haccpControlPlan.create({
      data: {
        organizationId: ORG_A,
        planVersionId: VERSION,
        controlMeasureLogicalId: measureLogical,
        hazardLogicalId: salmonellaLogical,
        classification: 'ppro',
        processStepId: stepId['recep']!,
        controlMeasure: 'Certificado del proveedor y cadena de frío controlada.',
        actionCriterion:
          'Certificado del proveedor vigente y carga en condiciones (criterio observable).',
        monitoringWhat: 'Certificado y condición de la carga en la recepción.',
        monitoringHow: 'Verificación documental y visual.',
        monitoringWho: 'Personal de recepción / calidad.',
        monitoringWhen: 'En cada recepción.',
        correction: 'Retener o rechazar el lote no conforme.',
        // HACCP-CORE-DATA-GAPS §E — disposición (qué se hace con el producto afectado).
        disposition:
          'Segregar el lote afectado; retener para evaluación y decidir rechazo o reproceso.',
        correctiveAction: 'Registrar el evento y notificar al proveedor.',
        createdBy: USER_A,
      },
    });
  }

  // HACCP-006 — 1 definición de verificación demo con 1 ocurrencia PRÓXIMA + Task nativa.
  // Sin formato configurado (§47) y sin inventar resultados (§46): queda pendiente.
  const verLogical = randomUUID();
  const verDefId = '00000000-0000-4000-8000-00000000ad01';
  const verOccId = '00000000-0000-4000-8000-00000000ad02';
  const verTaskId = '00000000-0000-4000-8000-00000000ad03';
  await prisma.haccpVerificationDefinition.create({
    data: {
      id: verDefId,
      organizationId: ORG_A,
      planVersionId: VERSION,
      verificationLogicalId: verLogical,
      scopeType: 'plan',
      title: 'Revisión de registros de control operacional',
      purpose:
        'Confirmar que los registros de control se llenan y conservan conforme a lo establecido.',
      method: 'Revisión documental de los registros del periodo.',
      responsibleUserId: USER_A,
      frequencyType: 'monthly',
      frequencyConfig: { interval: 1, endDate: null },
      recordStrategy: 'none',
      evidenceRequired: false,
      status: 'active',
      startAt: new Date('2026-11-01T00:00:00.000Z'),
      notifyBeforeDays: 7,
      createdBy: USER_A,
    },
  });
  await prisma.haccpVerificationOccurrence.create({
    data: {
      id: verOccId,
      organizationId: ORG_A,
      planId: PLAN,
      verificationLogicalId: verLogical,
      occurrenceKey: 'monthly:2026-11',
      title: 'Revisión de registros de control operacional',
      plannedStart: new Date('2026-11-01T00:00:00.000Z'),
      dueAt: new Date('2026-11-01T00:00:00.000Z'),
      responsibleUserId: USER_A,
      taskId: verTaskId,
      status: 'scheduled',
    },
  });
  await prisma.task.create({
    data: {
      id: verTaskId,
      organizationId: ORG_A,
      folio: 'TSK-2026-HV01',
      title: 'Verificación: Revisión de registros de control operacional — 2026-11-01',
      description:
        'Confirmar que los registros de control se llenan y conservan conforme a lo establecido.',
      taskType: 'follow_up',
      origin: 'other',
      status: 'pending',
      responsibleUserId: USER_A,
      targetDate: new Date('2026-11-01T00:00:00.000Z'),
      startDate: new Date('2026-11-01T00:00:00.000Z'),
      sourceType: 'haccp_verification',
      sourceId: verOccId,
      createdBy: USER_A,
    },
  });
}

// --- DOC-004: formato digital demo + 1 registro en proceso -------------------
const FORM_DOC = '00000000-0000-4000-8000-00000000fc01';
const FORM_VER = '00000000-0000-4000-8000-00000000fc02';
const REC_1 = '00000000-0000-4000-8000-00000000fc03';

/**
 * DOC-004 — «Registro de inspección de recepción» (FR-CA-001) como Formato digital con
 * formulario diseñado (campo condicional Rechazado→Motivo, tabla repetible de muestras) y 1
 * registro EN PROCESO. Demo operacional; sin inventar regulación (§48).
 */
async function seedRecords(): Promise<void> {
  if (await prisma.document.findUnique({ where: { id: FORM_DOC } })) return;

  const formSchema = {
    schemaVersion: 1,
    title: 'Inspección de recepción',
    sections: [
      {
        id: 'datos_recepcion',
        title: 'Datos de recepción',
        repeatable: false,
        fields: [
          { id: 'fecha', label: 'Fecha', kind: 'date', required: true },
          { id: 'proveedor', label: 'Proveedor', kind: 'text', required: true },
          { id: 'producto', label: 'Producto', kind: 'text', required: true },
          { id: 'lote', label: 'Lote', kind: 'lot', required: true },
          { id: 'cantidad', label: 'Cantidad', kind: 'number', required: true, unit: 'kg', min: 0 },
          {
            id: 'condicion_transporte',
            label: 'Condición del transporte',
            kind: 'select',
            required: true,
            options: [
              { value: 'adecuada', label: 'Adecuada' },
              { value: 'deficiente', label: 'Deficiente' },
            ],
          },
          {
            id: 'integridad_empaque',
            label: 'Integridad del empaque',
            kind: 'select',
            required: true,
            options: [
              { value: 'integro', label: 'Íntegro' },
              { value: 'danado', label: 'Dañado' },
            ],
          },
          {
            id: 'resultado',
            label: 'Resultado de inspección',
            kind: 'select',
            required: true,
            options: [
              { value: 'aceptado', label: 'Aceptado' },
              { value: 'rechazado', label: 'Rechazado' },
            ],
          },
          {
            id: 'motivo_rechazo',
            label: 'Motivo del rechazo',
            kind: 'textarea',
            required: true,
            visibleWhen: { fieldId: 'resultado', equals: 'rechazado' },
          },
          { id: 'observaciones', label: 'Observaciones', kind: 'textarea', required: false },
        ],
      },
      {
        id: 'muestras',
        title: 'Muestras inspeccionadas',
        repeatable: true,
        fields: [
          { id: 'muestra', label: 'Muestra', kind: 'text', required: true },
          {
            id: 'resultado_muestra',
            label: 'Resultado',
            kind: 'select',
            required: true,
            options: [
              { value: 'conforme', label: 'Conforme' },
              { value: 'no_conforme', label: 'No conforme' },
            ],
          },
          { id: 'observacion', label: 'Observación', kind: 'text', required: false },
        ],
      },
    ],
  };

  await prisma.document.create({
    data: {
      id: FORM_DOC,
      organizationId: ORG_A,
      code: 'FR-CA-001',
      title: 'Registro de inspección de recepción',
      description: 'Formato digital para la inspección de materia prima en recepción.',
      documentType: 'form',
      origin: 'internal',
      status: 'effective',
      confidentiality: 'internal',
      currentVersionLabel: 'v1',
      siteId: SITE_A,
      responsibleUserId: USER_A,
      issuedAt: new Date('2026-01-05T00:00:00.000Z'),
      effectiveAt: new Date('2026-01-05T00:00:00.000Z'),
      createdBy: USER_A,
    },
  });
  await prisma.documentVersion.create({
    data: {
      id: FORM_VER,
      organizationId: ORG_A,
      documentId: FORM_DOC,
      label: 'v1',
      status: 'published',
      isCurrent: true,
      author: USER_A,
      publishedAt: new Date('2026-01-05T00:00:00.000Z'),
      formSchema,
    },
  });
  await prisma.documentHistory.create({
    data: {
      organizationId: ORG_A,
      documentId: FORM_DOC,
      action: 'document.created',
      actorUserId: USER_A,
    },
  });

  // 1 registro EN PROCESO (folio REG-2026-000001). Datos parciales; resultado pendiente
  // (por eso está en proceso, no enviado) — sin inventar un dictamen.
  const recordData = {
    values: {
      fecha: '2026-02-10',
      proveedor: 'Avícola del Norte',
      producto: 'Huevo fresco',
      lote: 'LOT-2026-0210',
      cantidad: 480,
      condicion_transporte: 'adecuada',
      integridad_empaque: 'integro',
    },
    rows: {
      muestras: [
        { muestra: 'M-1', resultado_muestra: 'conforme', observacion: '' },
        { muestra: 'M-2', resultado_muestra: 'conforme', observacion: '' },
      ],
    },
  };
  await prisma.recordInstance.create({
    data: {
      id: REC_1,
      organizationId: ORG_A,
      recordNumber: 'REG-2026-000001',
      documentId: FORM_DOC,
      documentVersionId: FORM_VER,
      formCode: 'FR-CA-001',
      formTitle: 'Registro de inspección de recepción',
      formVersionLabel: 'v1',
      status: 'in_progress',
      data: recordData,
      sourceType: 'manual',
      createdBy: USER_A,
      startedAt: new Date('2026-02-10T15:00:00.000Z'),
    },
  });
  // Avanza el contador de folios para que el próximo registro sea REG-2026-000002.
  await prisma.recordCodeCounter.upsert({
    where: { organizationId_year: { organizationId: ORG_A, year: 2026 } },
    update: { lastSeq: 1 },
    create: { organizationId: ORG_A, year: 2026, lastSeq: 1 },
  });
}

async function main(): Promise<void> {
  // Base: idempotente con `skipDuplicates`.
  await prisma.organization.createMany({
    skipDuplicates: true,
    data: [
      { id: ORG_A, name: 'Alimentos Demo A', slug: 'demo-a' },
      { id: ORG_B, name: 'Alimentos Demo B', slug: 'demo-b' },
    ],
  });
  await prisma.user.createMany({
    skipDuplicates: true,
    data: [
      { id: USER_A, email: 'evaluador.a@example.test', displayName: 'Evaluador A' },
      { id: USER_B, email: 'evaluador.b@example.test', displayName: 'Evaluador B' },
      { id: USER_C, email: 'revisor.c@example.test', displayName: 'Revisor C' },
    ],
  });
  await prisma.membership.createMany({
    skipDuplicates: true,
    data: [
      { organizationId: ORG_A, userId: USER_A, role: 'owner' },
      { organizationId: ORG_B, userId: USER_B, role: 'owner' },
      { organizationId: ORG_A, userId: USER_C, role: 'evaluator' },
    ],
  });
  await prisma.site.createMany({
    skipDuplicates: true,
    data: [
      { id: SITE_A, organizationId: ORG_A, code: 'PN', name: 'Planta Norte' },
      { id: SITE_B, organizationId: ORG_B, code: 'PS', name: 'Planta Sur' },
    ],
  });

  await ensureTemplate(MASTER_FW, MASTER_VER, null, 'f', {
    scope: 'master',
    frameworkName: 'Diagnóstico interno HACCP (maestro)',
    frameworkDescription: 'Marco maestro administrado por GAPSI.',
    sourceMasterVersionId: null,
    contentHash: 'seed-master-v1',
    createdBy: null,
  });
  await ensureTemplate(PRIV_FW_A, PRIV_VER_A, ORG_A, 'e', {
    scope: 'organization',
    frameworkName: 'Diagnóstico interno HACCP (copia A)',
    frameworkDescription: 'Copia privada de la organización A a partir del maestro.',
    sourceMasterVersionId: MASTER_VER,
    contentHash: 'seed-priv-a-v1',
    createdBy: USER_A,
  });

  await seedDiagnostic();
  await seedDocuments();
  await seedEditorDocuments();
  await seedStructuredDocuments();
  await seedVersionedProcedures();
  await seedSmartReferences();
  // DOC-UX-001/002: tema/diseño documental demo para la organización A.
  await prisma.documentTheme.upsert({
    where: { organizationId: ORG_A },
    update: {},
    create: {
      organizationId: ORG_A,
      primaryColor: '#0f2440',
      secondaryColor: '#e5e7eb',
      accentColor: '#2563eb',
      textColor: '#1f2937',
      headingColor: '#0f2440',
      designId: 'c3-modern',
      showC3Attribution: true,
      updatedBy: USER_A,
    },
  });
  // DOC-UX-002: suscripción demo (provisional, sin billing real). La organización A
  // usa plan Intermedio anual → puede ocultar la atribución de C3 (elegible). La
  // organización B queda sin suscripción → atribución siempre visible.
  await prisma.organizationSubscription.upsert({
    where: { organizationId: ORG_A },
    update: {},
    create: {
      organizationId: ORG_A,
      plan: 'intermediate',
      billingCadence: 'annual',
      updatedBy: USER_A,
    },
  });
  await seedControlDocuments();
  await seedCapa();
  await seedQualityAnalysis();
  await seedProjectsAndTasks();
  // DOC-003: tras las tareas fijas (folios avanzados), activa el Programa oficial.
  await seedProgramExecution();
  await seedFrameworkPackages();
  await seedFrameworkTransitionDemo();
  await seedAudits();
  await seedEventsAndKpis();
  await seedDataStudy();
  await seedHaccp();
  await seedRecords();

  console.log(
    'Seed aplicado/actualizado (idempotente): orgs, usuarios, sitios, maestro + copia privada, 1 diagnóstico, CAPA, análisis, proyectos, tareas, auditorías, eventos/KPI, 1 estudio de datos demo (EST-2026-0001), 1 plan HACCP demo (PL-HACCP-001) y 1 formato digital demo (FR-CA-001) con 1 registro en proceso.',
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

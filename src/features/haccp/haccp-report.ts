/**
 * HACCP-007 — Plan HACCP FORMAL como HTML seguro con estructura `.doc-render` (reutiliza el
 * motor de páginas `PaginatedDocument` y el estilo documental, igual que el reporte CAPA 8D).
 *
 * PRINCIPIO: el workspace HACCP es la fuente de verdad; este módulo es SÓLO la representación
 * documental de una VERSIÓN EXACTA (los datos llegan ya resueltos por `buildHaccpFormalPlan`).
 * Aquí no hay Prisma: es puro y determinista (testeable). Reutiliza toda la LÓGICA de dominio
 * (labels, escalas de riesgo, árbol P1-P8, completitudes) sin duplicar reglas.
 *
 * Documento = 5 pasos preliminares + 7 principios (12 pasos metodológicos), aunque el workspace
 * muestre 11 pestañas (el paso 5 «Confirmación in situ» comparte pestaña con el 4). El árbol
 * P1-P8 y el uso previsto se imprimen desde el SNAPSHOT de esa evaluación/versión, nunca
 * reconstruidos contra la configuración vigente.
 */

const EMPTY = '—';
const NONE = 'Sin información registrada.';
const PENDING = 'Pendiente de definir.';
const NOT_CONFIGURED = 'No configurado.';

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// --- DTOs (datos ya resueltos por el builder) --------------------------------

export interface HaccpReportVersionInfo {
  versionLabel: string;
  status: string;
  statusLabel: string;
  isCurrent: boolean;
  createdAtLabel: string;
  publishedAtLabel: string | null;
  changeNotes: string | null;
}

export interface HaccpReportTeamMember {
  name: string;
  area: string | null;
  jobTitle: string | null;
  haccpRole: string | null;
  responsibility: string | null;
  trainingSummary: string | null;
  isLeader: boolean;
  isExternal: boolean;
}

/** Fuente documental fijada (código + título + versión EXACTA, nunca «latest»). */
export interface HaccpReportSourceRef {
  kindLabel: string;
  code: string | null;
  title: string | null;
  versionLabel: string | null;
  statusLabel: string | null;
  category: string | null;
  notes: string | null;
}

export interface HaccpReportIntendedUse {
  intendedUse: string | null;
  intendedConsumer: string | null;
  sensitiveGroups: string | null;
  usageConditions: string | null;
  distributionConditions: string | null;
  preparationOrHandling: string | null;
  misuseConsiderations: string | null;
  otherIntendedUseNotes: string | null;
}

export interface HaccpReportInput {
  name: string;
  typeLabel: string;
  sourceLabel: string;
  origin: string | null;
}
export interface HaccpReportDestination {
  typeLabel: string;
  label: string | null;
}
export interface HaccpReportOutput {
  name: string;
  typeLabel: string;
  condition: string | null;
  destinations: HaccpReportDestination[];
}
export interface HaccpReportStep {
  number: string;
  name: string;
  stepTypeLabel: string;
  area: string | null;
  responsibleName: string | null;
  responsibleRole: string | null;
  equipment: string | null;
  description: string | null;
  parameters: string | null;
  notes: string | null;
  inputs: HaccpReportInput[];
  outputs: HaccpReportOutput[];
}
export interface HaccpReportConnection {
  fromName: string;
  toName: string;
  typeLabel: string;
  label: string | null;
}
export interface HaccpReportOnsite {
  confirmed: boolean;
  atLabel: string | null;
  byName: string | null;
  notes: string | null;
}

export interface HaccpReportHazardRow {
  contextLabel: string | null;
  typeLabel: string;
  name: string;
  originOrCause: string | null;
  probability: number;
  severity: number;
  riskScore: number;
  bandLabel: string;
  significant: boolean;
  justification: string | null;
  existingControlMeasure: string | null;
}
export interface HaccpReportHazardGroup {
  title: string;
  subtitle: string | null;
  rows: HaccpReportHazardRow[];
}
export interface HaccpReportRiskMatrix {
  probabilityScale: { value: number; label: string }[];
  severityScale: { value: number; label: string }[];
  scoreFormula: string;
  threshold: number;
}

export interface HaccpReportPathItem {
  questionId: string;
  questionText: string;
  answer: string;
  answerLabel: string;
}
export interface HaccpReportControlPlan {
  controlMeasure: string | null;
  criticalLimit: string | null;
  actionCriterion: string | null;
  monitoringWhat: string | null;
  monitoringHow: string | null;
  monitoringWho: string | null;
  monitoringWhen: string | null;
  correction: string | null;
  disposition: string | null;
  correctiveAction: string | null;
  recordReference: string | null;
}
export interface HaccpReportAssessment {
  hazardName: string;
  sourceLabel: string;
  classification: string;
  classificationLabel: string;
  classificationSource: string;
  methodKey: string;
  methodVersion: string;
  path: HaccpReportPathItem[];
  justification: string | null;
  needsReview: boolean;
  plan: HaccpReportControlPlan | null;
}

export interface HaccpReportValidation {
  hazardName: string;
  classificationLabel: string;
  controlMeasure: string | null;
  criticalLimit: string | null;
  actionCriterion: string | null;
  statusLabel: string;
  resultLabel: string;
  objective: string | null;
  methodLabel: string;
  technicalBasis: string | null;
  acceptanceCriteria: string | null;
  evidenceSummary: string | null;
  conclusion: string | null;
  performedByName: string | null;
  reviewedByName: string | null;
  performedAtLabel: string | null;
  nextValidationAtLabel: string | null;
  pending: boolean;
}

export interface HaccpReportVerificationDef {
  title: string;
  scopeLabel: string;
  purpose: string | null;
  relatedTo: string | null;
  methodLabel: string | null;
  responsibleName: string | null;
  frequencyLabel: string;
  recordStrategyLabel: string;
  evidenceRequired: boolean;
  statusLabel: string;
  lastResultLabel: string | null;
  lastExecutionLabel: string | null;
  nextExecutionLabel: string | null;
}

export interface HaccpReportRecordDoc {
  kindLabel: string;
  code: string | null;
  title: string | null;
  versionLabel: string | null;
  strategyLabel: string | null;
}

/** Conteos de completitud (calculados por el builder con los helpers de dominio). */
export interface HaccpReportTotals {
  materialsAnalyzed: number;
  materialsTotal: number;
  stepsAnalyzed: number;
  stepsTotal: number;
  significant: number;
  significantWithoutControl: number;
  evaluated: number;
  pcc: number;
  ppro: number;
  ppr: number;
  controlledElsewhere: number;
  reviewRequired: number;
  incompletePlans: number;
  limitsPending: number;
  monitoringWithoutRecord: number;
  validatableTotal: number;
  validatedSatisfactory: number;
  validationsPending: number;
  verificationDefs: number;
}

export interface HaccpFormalPlanData {
  plan: {
    code: string;
    title: string;
    statusLabel: string;
    scope: string | null;
    productProcess: string | null;
    siteName: string | null;
    responsibleName: string | null;
    nextReviewLabel: string | null;
    emissionLabel: string | null;
  };
  organizationName: string;
  organizationLogoUrl: string | null;
  version: HaccpReportVersionInfo;
  /** Marca de agua por estado de la versión: borrador/obsoleto; publicada vigente = null. */
  watermark: 'draft' | 'obsolete' | null;
  team: HaccpReportTeamMember[];
  productRefs: HaccpReportSourceRef[];
  materialRefs: HaccpReportSourceRef[];
  packagingRefs: HaccpReportSourceRef[];
  intendedUse: HaccpReportIntendedUse;
  steps: HaccpReportStep[];
  connections: HaccpReportConnection[];
  onsite: HaccpReportOnsite;
  materialHazardGroups: HaccpReportHazardGroup[];
  processHazardGroups: HaccpReportHazardGroup[];
  riskMatrix: HaccpReportRiskMatrix;
  assessments: HaccpReportAssessment[];
  validations: HaccpReportValidation[];
  verificationDefs: HaccpReportVerificationDef[];
  recordDocs: HaccpReportRecordDoc[];
  versionHistory: HaccpReportVersionInfo[];
  totals: HaccpReportTotals;
}

// --- Readiness (estado de preparación de los 12 pasos) -----------------------

export type ReadinessStatus = 'complete' | 'partial' | 'pending' | 'review_required';
export const READINESS_STATUS_LABEL: Record<ReadinessStatus, string> = {
  complete: 'Completo',
  partial: 'Parcial',
  pending: 'Pendiente',
  review_required: 'Revisión requerida',
};
export interface HaccpReadinessItem {
  step: number;
  title: string;
  status: ReadinessStatus;
  statusLabel: string;
  detail: string | null;
}

const some = (...vals: (string | null | undefined)[]) => vals.some((v) => Boolean(v && v.trim()));
const all = (...vals: (string | null | undefined)[]) => vals.every((v) => Boolean(v && v.trim()));

/**
 * Evalúa metodológicamente los 12 pasos a partir de los datos ya resueltos. Determinista y puro
 * (§52). No «maquilla»: refleja el estado real (§56). El paso 4 (flujo) y 5 (confirmación in situ)
 * se evalúan por separado aunque compartan pestaña (§53).
 */
export function computeHaccpReadiness(data: HaccpFormalPlanData): HaccpReadinessItem[] {
  const t = data.totals;
  const item = (
    step: number,
    title: string,
    status: ReadinessStatus,
    detail: string | null = null,
  ): HaccpReadinessItem => ({
    step,
    title,
    status,
    statusLabel: READINESS_STATUS_LABEL[status],
    detail,
  });

  // 1. Equipo HACCP
  const hasLeader = data.team.some((m) => m.isLeader);
  const step1 = !data.team.length
    ? item(1, 'Equipo HACCP', 'pending', 'Sin miembros registrados.')
    : !hasLeader
      ? item(1, 'Equipo HACCP', 'partial', 'Falta designar al líder del equipo.')
      : item(1, 'Equipo HACCP', 'complete');

  // 2. Descripción del producto
  const step2 = data.productRefs.length
    ? item(2, 'Descripción del producto', 'complete')
    : item(2, 'Descripción del producto', 'pending', 'Sin producto/ficha técnica registrada.');

  // 3. Uso previsto
  const iu = data.intendedUse;
  const iuCore = all(iu.intendedUse, iu.intendedConsumer);
  const iuAny = some(
    iu.intendedUse,
    iu.intendedConsumer,
    iu.usageConditions,
    iu.distributionConditions,
    iu.preparationOrHandling,
    iu.misuseConsiderations,
  );
  const step3 = iuCore
    ? item(3, 'Uso previsto', 'complete')
    : iuAny
      ? item(3, 'Uso previsto', 'partial', 'Faltan uso previsto o consumidor previsto.')
      : item(3, 'Uso previsto', 'pending', 'Sin información de uso previsto.');

  // 4. Diagrama de flujo
  const step4 = data.steps.length
    ? item(4, 'Elaboración del diagrama de flujo', 'complete')
    : item(4, 'Elaboración del diagrama de flujo', 'pending', 'Sin etapas de proceso registradas.');

  // 5. Confirmación in situ
  const step5 = data.onsite.confirmed
    ? item(5, 'Confirmación in situ del diagrama', 'complete')
    : item(5, 'Confirmación in situ del diagrama', 'pending', 'Pendiente de confirmación in situ.');

  // 6. Análisis de peligros
  const anyAnalysis = t.materialsAnalyzed + t.stepsAnalyzed > 0;
  const fullyAnalyzed =
    t.materialsAnalyzed >= t.materialsTotal && t.stepsAnalyzed >= t.stepsTotal && anyAnalysis;
  const step6 = !anyAnalysis
    ? item(6, 'Análisis de peligros', 'pending', 'Sin peligros analizados.')
    : !fullyAnalyzed
      ? item(
          6,
          'Análisis de peligros',
          'partial',
          `Entradas ${t.materialsAnalyzed}/${t.materialsTotal}, etapas ${t.stepsAnalyzed}/${t.stepsTotal}.`,
        )
      : item(6, 'Análisis de peligros', 'complete');

  // 7. Determinación de PCC
  const anyReview = data.assessments.some((a) => a.needsReview) || t.reviewRequired > 0;
  const step7 =
    t.significant === 0
      ? item(
          7,
          'Determinación de PCC',
          anyAnalysis ? 'complete' : 'pending',
          anyAnalysis ? 'Sin peligros significativos.' : 'Sin peligros evaluados.',
        )
      : anyReview
        ? item(
            7,
            'Determinación de PCC',
            'review_required',
            'Hay evaluaciones que requieren revisión.',
          )
        : t.evaluated >= t.significant
          ? item(7, 'Determinación de PCC', 'complete')
          : item(
              7,
              'Determinación de PCC',
              'partial',
              `${t.evaluated}/${t.significant} peligros significativos evaluados.`,
            );

  // 8. Límites críticos y criterios de acción
  const controlPlans = t.pcc + t.ppro;
  const step8 =
    controlPlans === 0
      ? item(8, 'Límites críticos', 'pending', 'Sin PCC/PPRO que requieran límite o criterio.')
      : t.limitsPending > 0
        ? item(
            8,
            'Límites críticos',
            'partial',
            `${t.limitsPending} límite(s)/criterio(s) por definir.`,
          )
        : item(8, 'Límites críticos', 'complete');

  // 9. Sistema de monitoreo
  const step9 =
    controlPlans === 0
      ? item(9, 'Sistema de monitoreo', 'pending', 'Sin PCC/PPRO que monitorear.')
      : t.incompletePlans > 0
        ? item(
            9,
            'Sistema de monitoreo',
            'partial',
            `${t.incompletePlans} plan(es) de control incompleto(s).`,
          )
        : item(9, 'Sistema de monitoreo', 'complete');

  // 10. Acciones correctivas
  const step10 =
    controlPlans === 0
      ? item(10, 'Acciones correctivas', 'pending', 'Sin PCC/PPRO con acciones correctivas.')
      : t.incompletePlans > 0
        ? item(
            10,
            'Acciones correctivas',
            'partial',
            'Hay planes de control sin corrección/acción correctiva.',
          )
        : item(10, 'Acciones correctivas', 'complete');

  // 11. Validación y verificación
  const step11 =
    t.validatableTotal === 0 && t.verificationDefs === 0
      ? item(
          11,
          'Validación y verificación',
          'pending',
          'Sin validaciones ni verificaciones configuradas.',
        )
      : t.validatedSatisfactory >= t.validatableTotal && t.verificationDefs > 0
        ? item(11, 'Validación y verificación', 'complete')
        : item(
            11,
            'Validación y verificación',
            'partial',
            `Validaciones ${t.validatedSatisfactory}/${t.validatableTotal}, verificaciones ${t.verificationDefs}.`,
          );

  // 12. Registros y documentación
  const step12 = data.recordDocs.length
    ? item(12, 'Registros y documentación', 'complete')
    : item(12, 'Registros y documentación', 'pending', 'Sin documentos/registros vinculados.');

  return [step1, step2, step3, step4, step5, step6, step7, step8, step9, step10, step11, step12];
}

// --- Render helpers ----------------------------------------------------------

function metaRow(label: string, value: string): string {
  return `<div class="doc-render__meta-item"><dt>${esc(label)}</dt><dd>${value || EMPTY}</dd></div>`;
}
function field(label: string, value: unknown, emptyText = NONE): string {
  const v = value == null || String(value).trim() === '' ? emptyText : esc(value);
  return `<div class="doc-report__field"><span class="doc-report__field-label">${esc(label)}</span><p>${v}</p></div>`;
}
function section(title: string, body: string): string {
  return `<section class="doc-render__section"><h2>${esc(title)}</h2>${body}</section>`;
}
function h3(title: string): string {
  return `<h3>${esc(title)}</h3>`;
}
function empty(text: string): string {
  return `<p class="doc-render__empty">${esc(text)}</p>`;
}
function table(headers: string[], rows: string[][], emptyText = NONE): string {
  if (!rows.length) return empty(emptyText);
  const head = headers.map((h) => `<th>${esc(h)}</th>`).join('');
  const body = rows
    .map((r) => `<tr>${r.map((c) => `<td>${c || EMPTY}</td>`).join('')}</tr>`)
    .join('');
  return `<div class="doc-render__table-wrap"><table class="doc-render__table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** Marca de agua por página (el motor la clona en cada hoja, sobre todo el contenido). */
function watermarkHtml(kind: 'draft' | 'obsolete'): string {
  const text =
    kind === 'draft' ? 'BORRADOR — NO CONTROLADO' : 'DOCUMENTO OBSOLETO — COPIA NO CONTROLADA';
  const cls =
    kind === 'obsolete'
      ? 'doc-copy__watermark doc-copy__watermark--obsolete'
      : 'doc-copy__watermark';
  return `<div class="${cls}" aria-hidden="true"><span>${esc(text)}</span></div>`;
}

function readinessBadge(status: ReadinessStatus): string {
  return `<span class="haccp-readiness__badge haccp-readiness__badge--${status}">${esc(READINESS_STATUS_LABEL[status])}</span>`;
}

// --- Render principal --------------------------------------------------------

/** Construye el Plan HACCP formal completo (12 pasos) como HTML `.doc-render`. */
export function renderHaccpPlanReportHtml(data: HaccpFormalPlanData): string {
  const org = data.organizationName?.trim() || 'Organización';
  const brand = data.organizationLogoUrl
    ? `<img class="doc-render__org-logo" src="${esc(data.organizationLogoUrl)}" alt="${esc(org)}">`
    : `<span class="doc-render__org-name">${esc(org)}</span>`;

  // 7/8 — Portada / identificación (header completo, logo solo aquí; el motor lo compacta 2..N).
  const header = `<header class="doc-render__header">
    <div class="doc-render__org-brand">${brand}</div>
    <div class="doc-render__docid">
      <p class="doc-render__kicker">PLAN HACCP</p>
      <h1 class="doc-render__title">${esc(data.plan.title)}</h1>
      <dl class="doc-render__meta">
        ${metaRow('Código', esc(data.plan.code))}
        ${metaRow('Versión', esc(data.version.versionLabel))}
        ${metaRow('Estado', esc(data.version.statusLabel))}
        ${metaRow('Sitio', esc(data.plan.siteName ?? ''))}
        ${metaRow('Producto / proceso', esc(data.plan.productProcess ?? ''))}
        ${metaRow('Responsable', esc(data.plan.responsibleName ?? ''))}
        ${metaRow('Fecha de emisión', esc(data.plan.emissionLabel ?? ''))}
        ${metaRow('Próxima revisión', esc(data.plan.nextReviewLabel ?? ''))}
      </dl>
    </div>
  </header>`;

  // Estado de preparación (al inicio, §54): 12 pasos con su estado real.
  const readiness = computeHaccpReadiness(data);
  const readinessRows = readiness.map((r) => [
    String(r.step),
    esc(r.title),
    readinessBadge(r.status),
    esc(r.detail ?? ''),
  ]);
  const readinessSection = section(
    'Estado de preparación del Plan HACCP',
    `<p class="doc-report__note">Alcance: ${esc(data.plan.scope ?? EMPTY)}</p>` +
      table(['Paso', 'Etapa metodológica', 'Estado', 'Observación'], readinessRows),
  );

  // ---- PASOS PRELIMINARES ----------------------------------------------------

  // 1. Equipo HACCP
  const teamRows = data.team.map((m) => [
    esc(m.name) + (m.isExternal ? ' <span class="doc-render__tag">Externo</span>' : ''),
    esc(m.area ?? ''),
    esc(m.jobTitle ?? ''),
    esc(m.haccpRole ?? ''),
    esc(m.responsibility ?? ''),
    esc(m.trainingSummary ?? ''),
    m.isLeader ? 'Sí' : EMPTY,
  ]);
  const step1 = section(
    '1. Equipo HACCP',
    table(
      ['Nombre', 'Área', 'Puesto', 'Rol HACCP', 'Responsabilidad', 'Capacitación', 'Líder'],
      teamRows,
      'Sin equipo HACCP registrado.',
    ),
  );

  // 2. Descripción del producto (producto terminado + materias primas + empaque)
  const refTable = (refs: HaccpReportSourceRef[], emptyText: string) =>
    table(
      ['Código', 'Título', 'Versión', 'Estado', 'Categoría', 'Notas'],
      refs.map((r) => [
        esc(r.code ?? ''),
        esc(r.title ?? ''),
        esc(r.versionLabel ?? ''),
        esc(r.statusLabel ?? ''),
        esc(r.category ?? ''),
        esc(r.notes ?? ''),
      ]),
      emptyText,
    );
  // Cada tabla en su propia sección de nivel superior (el motor pagina/parte por filas).
  const step2 =
    section(
      '2. Descripción del producto',
      h3('A. Producto terminado') +
        refTable(data.productRefs, 'Sin producto terminado registrado. Ficha técnica pendiente.'),
    ) +
    section(
      '2. Descripción del producto — Materias primas',
      h3('B. Materias primas y fuentes relacionadas') +
        refTable(data.materialRefs, 'Sin materias primas registradas.'),
    ) +
    (data.packagingRefs.length
      ? section(
          '2. Descripción del producto — Materiales de empaque',
          h3('C. Materiales de empaque') +
            refTable(data.packagingRefs, 'Sin materiales de empaque registrados.'),
        )
      : '');

  // 3. Uso previsto
  const iu = data.intendedUse;
  const step3 = section(
    '3. Uso previsto',
    field('Uso previsto del producto', iu.intendedUse) +
      field('Consumidor previsto', iu.intendedConsumer) +
      (iu.sensitiveGroups ? field('Grupos sensibles', iu.sensitiveGroups) : '') +
      field('Condiciones de uso / preparación', iu.usageConditions) +
      field('Condiciones de distribución', iu.distributionConditions) +
      field('Manipulación esperada', iu.preparationOrHandling) +
      field('Uso incorrecto razonablemente previsible', iu.misuseConsiderations) +
      (iu.otherIntendedUseNotes ? field('Observaciones', iu.otherIntendedUseNotes) : ''),
  );

  // 4. Diagrama de flujo (4.1 diagrama + 4.2 descripción de etapas). Sin vista de mapa redundante.
  const flowNodes = data.steps.length
    ? `<ol class="haccp-flow-doc">` +
      data.steps
        .map((s) => {
          const outs = data.connections
            .filter((c) => c.fromName === s.name)
            .map(
              (c) =>
                `<li>→ ${esc(c.toName)}${c.label ? ` · ${esc(c.label)}` : ''} <span class="muted">(${esc(c.typeLabel)})</span></li>`,
            )
            .join('');
          return `<li class="haccp-flow-doc__node"><span class="haccp-flow-doc__num">${esc(s.number)}</span><span class="haccp-flow-doc__name">${esc(s.name)}</span> <span class="muted">· ${esc(s.stepTypeLabel)}</span>${outs ? `<ul class="haccp-flow-doc__conns">${outs}</ul>` : ''}</li>`;
        })
        .join('') +
      `</ol>`
    : empty('Sin diagrama de flujo registrado.');

  // 4.2 — cada etapa es un bloque compacto en su propia sección (paginación segura, sin filas
  // gigantes que se recorten; misma información que HaccpProcessStageDescriptionView).
  const stageList = (items: string[]) =>
    items.length
      ? `<ul class="haccp-stage__list">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
      : empty(NONE);
  const stageSection = (s: (typeof data.steps)[number]) => {
    const ins = stageList(
      s.inputs.map(
        (i) =>
          `${esc(i.name)} <span class="muted">${esc(i.typeLabel)}${i.origin ? ` · ${esc(i.origin)}` : ` · ${esc(i.sourceLabel)}`}</span>`,
      ),
    );
    const outs = stageList(
      s.outputs.map((o) => {
        const dest = o.destinations.length
          ? o.destinations
              .map((d) => `${esc(d.typeLabel)}${d.label ? `: ${esc(d.label)}` : ''}`)
              .join(' / ')
          : 'Sin destino registrado';
        return `${esc(o.name)} <span class="muted">(${esc(o.typeLabel)})</span> → ${dest}`;
      }),
    );
    return section(
      `4.2 Descripción de las etapas — Etapa ${esc(s.number)}: ${esc(s.name)}`,
      metaRow('Tipo de etapa', esc(s.stepTypeLabel)) +
        metaRow('Área', esc(s.area ?? '')) +
        metaRow('Responsable', esc(s.responsibleName ?? s.responsibleRole ?? '')) +
        metaRow('Equipo / utensilios', esc(s.equipment ?? '')) +
        metaRow('Parámetros', esc(s.parameters ?? '')) +
        field('Descripción de actividad', s.description) +
        h3('Entradas y origen') +
        ins +
        h3('Salidas y destino') +
        outs +
        (s.notes ? field('Observaciones', s.notes) : ''),
    );
  };
  const step4 =
    section(
      '4. Elaboración del diagrama de flujo',
      h3('4.1 Diagrama de flujo') +
        `<div class="doc-report__figure haccp-flow-doc__wrap">${flowNodes}</div>`,
    ) +
    (data.steps.length
      ? data.steps.map(stageSection).join('')
      : section('4.2 Descripción de las etapas', empty('Sin etapas de proceso registradas.')));

  // 5. Confirmación in situ (sección propia en el documento, §24).
  const onsite = data.onsite;
  const step5 = section(
    '5. Confirmación in situ del diagrama de flujo',
    onsite.confirmed
      ? metaRow('Estado', 'Confirmado in situ') +
          metaRow('Fecha', esc(onsite.atLabel ?? '')) +
          metaRow('Confirmado por', esc(onsite.byName ?? '')) +
          field('Observaciones', onsite.notes)
      : `<p class="doc-render__empty doc-render__empty--warn">Pendiente de confirmación in situ.</p>` +
          (onsite.notes ? field('Observaciones', onsite.notes) : ''),
  );

  // ---- PRINCIPIOS HACCP ------------------------------------------------------

  // 6. Análisis de peligros (A materias primas/entradas, B proceso) + matriz de riesgo.
  // Cada grupo y la matriz en su propia sección de nivel superior (paginación por filas).
  const hazardTableOnly = (g: HaccpReportHazardGroup) =>
    table(
      [
        'Tipo',
        'Peligro',
        'Origen / causa',
        'Prob.',
        'Sev.',
        'Score',
        'Signif.',
        'Justificación',
        'Medida existente',
      ],
      g.rows.map((r) => [
        esc(r.typeLabel),
        esc(r.name) +
          (r.contextLabel ? `<br><span class="muted">${esc(r.contextLabel)}</span>` : ''),
        esc(r.originOrCause ?? ''),
        String(r.probability),
        String(r.severity),
        `${r.riskScore} <span class="muted">(${esc(r.bandLabel)})</span>`,
        r.significant ? 'Sí' : 'No',
        esc(r.justification ?? ''),
        esc(r.existingControlMeasure ?? ''),
      ]),
    );
  const rm = data.riskMatrix;
  const matrixHead = [
    'Sev. \\ Prob.',
    ...rm.probabilityScale.map((p) => `${p.value} · ${esc(p.label)}`),
  ];
  const matrixRows = [...rm.severityScale]
    .sort((a, b) => b.value - a.value)
    .map((s) => [
      `${s.value} · ${esc(s.label)}`,
      ...rm.probabilityScale.map((p) => {
        const score = rm.scoreFormula === 'sum' ? s.value + p.value : s.value * p.value;
        const band = score >= rm.threshold ? 'Significativo' : 'No signif.';
        return `${score}<br><span class="muted">${band}</span>`;
      }),
    ]);
  const groupSection = (prefix: string, g: HaccpReportHazardGroup) =>
    section(
      `${prefix}: ${g.title}`,
      (g.subtitle ? `<p class="doc-report__note">${esc(g.subtitle)}</p>` : '') + hazardTableOnly(g),
    );
  const step6 =
    (data.materialHazardGroups.length
      ? data.materialHazardGroups
          .map((g) => groupSection('6. Análisis de peligros — Materias primas / entradas', g))
          .join('')
      : section(
          '6. Análisis de peligros — Materias primas / entradas',
          empty('Sin peligros de materias primas registrados.'),
        )) +
    (data.processHazardGroups.length
      ? data.processHazardGroups
          .map((g) => groupSection('6. Análisis de peligros — Proceso', g))
          .join('')
      : section(
          '6. Análisis de peligros — Proceso',
          empty('Sin peligros de proceso registrados.'),
        )) +
    section(
      '6. Análisis de peligros — Matriz de riesgo',
      `<p class="doc-report__note">Metodología de esta versión · Fórmula: ${esc(rm.scoreFormula === 'sum' ? 'suma (P+S)' : 'producto (P×S)')} · Umbral de significancia: ${rm.threshold}</p>` +
        table(matrixHead, matrixRows),
    );

  // 7. Determinación de PCC (árbol P1-P8 desde el SNAPSHOT de cada evaluación).
  const assessmentBlocks = data.assessments.length
    ? data.assessments
        .map((a) => {
          const pathRows = a.path
            .map(
              (p) =>
                `<tr><td>${esc(p.questionId)}</td><td>${esc(p.questionText)}</td><td>${esc(p.answerLabel)}</td></tr>`,
            )
            .join('');
          const pathTable = a.path.length
            ? `<div class="doc-render__table-wrap"><table class="doc-render__table"><thead><tr><th>#</th><th>Pregunta</th><th>Respuesta</th></tr></thead><tbody>${pathRows}</tbody></table></div>`
            : empty('Sin camino de decisión registrado.');
          const pathLine = a.path.length
            ? `<p class="haccp-path-line">${a.path.map((p) => `${esc(p.questionId)} · ${esc(p.answerLabel)}`).join(' → ')} <strong>⇒ ${esc(a.classificationLabel)}</strong></p>`
            : '';
          const controlledNote =
            a.classification === 'controlled_elsewhere'
              ? field(
                  'Etapa / medida que controla el peligro',
                  a.justification,
                  'Identifíquese la etapa o medida en la justificación.',
                )
              : a.justification
                ? field('Justificación', a.justification)
                : '';
          // Sección de nivel superior por evaluación (paginan independientes; §63 no partir).
          return (
            `<section class="doc-render__section haccp-assessment"><h2>7. Determinación de PCC — ${esc(a.hazardName)}</h2>` +
            `<p class="muted">${esc(a.sourceLabel)}</p>` +
            `<p><span class="badge badge--class-${esc(a.classification)}">${esc(a.classificationLabel)}</span>${a.needsReview ? ' <span class="badge badge--warn">Revisión requerida</span>' : ''} <span class="muted">· Metodología ${esc(a.methodKey)} v${esc(a.methodVersion)}</span></p>` +
            pathLine +
            pathTable +
            controlledNote +
            `</section>`
          );
        })
        .join('')
    : section(
        '7. Determinación de PCC',
        empty('Sin evaluaciones de determinación de PCC registradas.'),
      );
  const step7 = assessmentBlocks;

  // 8. Límites críticos y criterios de acción (PCC → límite; PPRO → criterio).
  const limitRows = data.assessments
    .filter((a) => a.classification === 'pcc' || a.classification === 'ppro')
    .map((a) => [
      esc(a.hazardName),
      esc(a.classificationLabel),
      a.classification === 'pcc'
        ? esc(a.plan?.criticalLimit ?? '') || PENDING
        : `<span class="muted">${esc('No aplica')}</span>`,
      a.classification === 'ppro'
        ? esc(a.plan?.actionCriterion ?? '') || PENDING
        : `<span class="muted">${esc('No aplica')}</span>`,
    ]);
  const step8 = section(
    '8. Límites críticos y criterios de acción',
    table(
      ['Peligro', 'Clasificación', 'Límite crítico (PCC)', 'Criterio de acción (PPRO)'],
      limitRows,
      'Sin PCC/PPRO que requieran límite o criterio.',
    ),
  );

  // 9. Sistema de monitoreo
  const monRows = data.assessments
    .filter((a) => a.classification === 'pcc' || a.classification === 'ppro')
    .map((a) => [
      esc(a.hazardName) + `<br><span class="muted">${esc(a.classificationLabel)}</span>`,
      esc(a.plan?.monitoringWhat ?? '') || PENDING,
      esc(a.plan?.monitoringHow ?? '') || PENDING,
      esc(a.plan?.monitoringWho ?? '') || PENDING,
      esc(a.plan?.monitoringWhen ?? '') || PENDING,
      esc(a.plan?.recordReference ?? '') ||
        `<span class="muted">${esc('Registro de monitoreo: no configurado.')}</span>`,
    ]);
  const step9 = section(
    '9. Sistema de monitoreo',
    table(
      ['Peligro', 'Qué', 'Cómo', 'Quién', 'Cuándo / frecuencia', 'Registro asociado'],
      monRows,
      'Sin PCC/PPRO que monitorear.',
    ),
  );

  // 10. Acciones correctivas (corrección ≠ disposición ≠ acción correctiva).
  const corrRows = data.assessments
    .filter((a) => a.classification === 'pcc' || a.classification === 'ppro')
    .map((a) => [
      esc(a.hazardName) + `<br><span class="muted">${esc(a.classificationLabel)}</span>`,
      esc(a.plan?.correction ?? '') || PENDING,
      esc(a.plan?.disposition ?? '') || PENDING,
      esc(a.plan?.correctiveAction ?? '') || PENDING,
      esc(a.plan?.recordReference ?? '') || NOT_CONFIGURED,
    ]);
  const step10 = section(
    '10. Acciones correctivas',
    table(
      [
        'Peligro',
        'Corrección inmediata',
        'Disposición del producto/material',
        'Acción correctiva',
        'Registro asociado',
      ],
      corrRows,
      'Sin PCC/PPRO con acciones correctivas.',
    ),
  );

  // 11. Validación y verificación (11.1 validación, 11.2 verificación).
  const valRows = data.validations.map((v) => [
    esc(v.hazardName) + `<br><span class="muted">${esc(v.classificationLabel)}</span>`,
    v.pending ? 'Pendiente de validación.' : esc(v.statusLabel),
    v.pending ? EMPTY : esc(v.resultLabel),
    esc(v.methodLabel),
    esc(v.acceptanceCriteria ?? ''),
    esc(v.conclusion ?? ''),
    esc(v.performedByName ?? ''),
    esc(v.performedAtLabel ?? ''),
    esc(v.nextValidationAtLabel ?? ''),
  ]);
  const verRows = data.verificationDefs.map((d) => [
    esc(d.title),
    esc(d.scopeLabel) + (d.relatedTo ? `<br><span class="muted">${esc(d.relatedTo)}</span>` : ''),
    esc(d.purpose ?? ''),
    esc(d.methodLabel ?? ''),
    esc(d.responsibleName ?? ''),
    esc(d.frequencyLabel),
    esc(d.recordStrategyLabel) +
      (d.evidenceRequired ? '<br><span class="muted">Evidencia requerida</span>' : ''),
    esc(d.statusLabel),
    d.lastResultLabel || d.nextExecutionLabel
      ? `${d.lastResultLabel ? `Últ.: ${esc(d.lastResultLabel)}` : ''}${d.nextExecutionLabel ? `<br>Próx.: ${esc(d.nextExecutionLabel)}` : ''}`
      : EMPTY,
  ]);
  const step11 =
    section(
      '11. Validación y verificación',
      h3('11.1 Validación') +
        table(
          [
            'Medida / peligro',
            'Estado',
            'Resultado',
            'Método',
            'Criterio de aceptación',
            'Conclusión',
            'Realizado por',
            'Fecha',
            'Próxima validación',
          ],
          valRows,
          'Sin validaciones registradas. Pendiente de validación.',
        ),
    ) +
    section(
      '11.2 Verificación',
      table(
        [
          'Actividad',
          'Alcance / relación',
          'Propósito',
          'Método',
          'Responsable',
          'Frecuencia',
          'Registro / evidencia',
          'Estado',
          'Ejecuciones',
        ],
        verRows,
        'Sin actividades de verificación configuradas.',
      ),
    );

  // 12. Registros y documentación (solo recursos vinculados al plan).
  const step12 = section(
    '12. Registros y documentación',
    table(
      ['Tipo', 'Código', 'Título', 'Versión', 'Estrategia'],
      data.recordDocs.map((r) => [
        esc(r.kindLabel),
        esc(r.code ?? ''),
        esc(r.title ?? ''),
        esc(r.versionLabel ?? ''),
        esc(r.strategyLabel ?? ''),
      ]),
      'Sin documentos, formatos ni registros vinculados al plan.',
    ),
  );

  // Historial de versiones (al final).
  const historySection = section(
    'Historial de versiones',
    table(
      ['Versión', 'Fecha', 'Estado', 'Cambio'],
      data.versionHistory.map((v) => [
        esc(v.versionLabel),
        esc(v.publishedAtLabel ?? v.createdAtLabel),
        esc(v.statusLabel),
        esc(v.changeNotes ?? '') ||
          (v.versionLabel.startsWith('1.') && !v.changeNotes ? 'Documento nuevo' : ''),
      ]),
      'Sin historial de versiones.',
    ),
  );

  const footer = `<footer class="doc-render__footer">
    <p class="doc-render__confidential">DOCUMENTO CONTROLADO Y CONFIDENCIAL</p>
    <p>Plan HACCP de «${esc(org)}». Prohibida su reproducción total o parcial sin autorización.</p>
  </footer>`;

  const wm = data.watermark ? watermarkHtml(data.watermark) : '';

  return `<article class="doc-render doc-render--design-c3-modern doc-report haccp-report">${wm}${header}${readinessSection}${step1}${step2}${step3}${step4}${step5}${step6}${step7}${step8}${step9}${step10}${step11}${step12}${historySection}${footer}</article>`;
}

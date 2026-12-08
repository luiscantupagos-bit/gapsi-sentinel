/**
 * AUDIT-007 — Informe formal de auditoría como HTML seguro con estructura
 * `.doc-render` (reutiliza el motor de páginas `PaginatedDocument` y el estilo
 * documental, igual que el reporte CAPA 8D y el Plan HACCP formal).
 *
 * PRINCIPIO: el workspace de ejecución es la fuente de verdad; este módulo es SÓLO
 * la representación documental de una auditoría leída desde sus SNAPSHOTS
 * inmutables y la versión EXACTA ligada (los datos llegan ya resueltos por
 * `buildAuditFormalReport`). Aquí no hay Prisma: es puro y determinista (testeable).
 *
 * El informe es RESULTADO, no manual de auditoría: imprime resultados por
 * requisito, no la guía completa del auditor. Sin conclusiones generadas por IA:
 * los textos de conclusión provienen de campos estructurados existentes.
 */

const EMPTY = '—';
const NONE = 'Sin información registrada.';

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// --- DTOs (datos ya resueltos por el builder) --------------------------------

export interface AuditReportAudit {
  folio: string;
  title: string;
  auditTypeLabel: string;
  statusLabel: string;
  objective: string | null;
  scope: string | null;
  criteria: string | null;
  area: string | null;
  process: string | null;
  siteName: string | null;
  leadAuditorName: string | null;
  plannedDate: string | null;
  startedAt: string | null;
  endedAt: string | null;
  frameworkName: string | null;
  frameworkCode: string | null;
  versionLabel: string | null;
}

export interface AuditReportTeamMember {
  name: string;
  roleLabel: string | null;
  area: string | null;
}

export interface AuditReportSummary {
  hasCompliance: boolean;
  progressPct: number;
  compliancePct: number | null;
  requirements: number;
  evaluated: number;
  pending: number;
  notApplicable: number;
  conforming: number;
  partial: number;
  nonConforming: number;
  criticalUnmet: number;
  riskLabel: string | null;
}

export interface AuditReportSectionRow {
  code: string;
  title: string;
  requirements: number;
  evaluated: number;
  pending: number;
  compliancePct: number | null;
  nonConforming: number;
  observations: number;
}

export interface AuditReportRequirementRow {
  sectionCode: string;
  code: string;
  title: string;
  resultLabel: string;
  comment: string | null;
  foundEvidence: string | null;
  fieldVerification: boolean;
  lastEvaluatedAt: string | null;
  lastEvaluatedBy: string | null;
}

export interface AuditReportFindingRow {
  folio: string;
  requirementCode: string | null;
  classificationLabel: string;
  severityLabel: string;
  description: string | null;
  objectiveEvidence: string | null;
  statusLabel: string;
  capaFolio: string | null;
  capaStatusLabel: string | null;
}

export interface AuditReportEvidenceRow {
  typeLabel: string;
  description: string;
  source: string | null;
  requirementCode: string | null;
  reference: string | null;
  addedBy: string | null;
  addedAt: string | null;
}

export interface AuditReportCapaRow {
  capaFolio: string;
  findingFolio: string | null;
  statusLabel: string;
  ownerName: string | null;
  dueDate: string | null;
  effectivenessLabel: string | null;
  inconsistent: boolean;
}

export interface AuditReportConclusions {
  executiveSummary: string | null;
  conclusion: string | null;
  followUpRequired: boolean;
}

export interface AuditFormalReportData {
  organizationName: string;
  organizationLogoUrl: string | null;
  /** `draft` = auditoría no cerrada (planeada/en curso/en revisión/borrador). */
  watermark: 'draft' | null;
  generatedAtLabel: string;
  audit: AuditReportAudit;
  team: AuditReportTeamMember[];
  summary: AuditReportSummary;
  sections: AuditReportSectionRow[];
  requirements: AuditReportRequirementRow[];
  findings: AuditReportFindingRow[];
  evidence: AuditReportEvidenceRow[];
  capas: AuditReportCapaRow[];
  conclusions: AuditReportConclusions;
  /** true si hay hallazgos/CAPA abiertos (nota de continuidad). */
  openItemsNote: boolean;
  /** Advertencias técnicas de integridad hallazgo↔CAPA (nunca inventa datos). */
  integrityWarnings: string[];
}

// --- Render helpers (mismos ganchos que el motor de páginas) ------------------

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
function empty(text: string): string {
  return `<p class="doc-render__empty">${esc(text)}</p>`;
}
function pct(v: number | null): string {
  return v === null ? EMPTY : `${v}%`;
}
/** Una tabla por sección (el motor parte filas repitiendo thead). Celdas ya escapadas. */
function table(headers: string[], rows: string[][], emptyText = NONE): string {
  if (!rows.length) return empty(emptyText);
  const head = headers.map((h) => `<th>${esc(h)}</th>`).join('');
  const body = rows
    .map((r) => `<tr>${r.map((c) => `<td>${c || EMPTY}</td>`).join('')}</tr>`)
    .join('');
  return `<div class="doc-render__table-wrap"><table class="doc-render__table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function watermarkHtml(): string {
  return `<div class="doc-copy__watermark" aria-hidden="true"><span>BORRADOR — NO CONTROLADO</span></div>`;
}

// --- Render principal --------------------------------------------------------

/** Construye el informe formal de auditoría como HTML `.doc-render`. */
export function renderAuditReportHtml(data: AuditFormalReportData): string {
  const org = data.organizationName?.trim() || 'Organización';
  const brand = data.organizationLogoUrl
    ? `<img class="doc-render__org-logo" src="${esc(data.organizationLogoUrl)}" alt="${esc(org)}">`
    : `<span class="doc-render__org-name">${esc(org)}</span>`;
  const a = data.audit;

  // Portada / identificación (header completo; el motor lo compacta en 2..N).
  const header = `<header class="doc-render__header">
    <div class="doc-render__org-brand">${brand}</div>
    <div class="doc-render__docid">
      <p class="doc-render__kicker">INFORME DE AUDITORÍA</p>
      <h1 class="doc-render__title">${esc(a.title)}</h1>
      <dl class="doc-render__meta">
        ${metaRow('Folio', esc(a.folio))}
        ${metaRow('Marco', esc([a.frameworkName, a.frameworkCode].filter(Boolean).join(' · ')))}
        ${metaRow('Versión', esc(a.versionLabel ?? ''))}
        ${metaRow('Tipo', esc(a.auditTypeLabel))}
        ${metaRow('Sitio', esc(a.siteName ?? ''))}
        ${metaRow('Auditor líder', esc(a.leadAuditorName ?? ''))}
        ${metaRow('Fechas', esc(fechasLabel(a)))}
        ${metaRow('Estado', esc(a.statusLabel))}
      </dl>
    </div>
  </header>`;

  // §7 — Sección 1: Identificación.
  const identification = section(
    '1. Identificación de la auditoría',
    field('Objetivo', a.objective) +
      field('Alcance', a.scope) +
      field('Criterios', a.criteria) +
      field('Área / proceso', [a.area, a.process].filter(Boolean).join(' · ')) +
      table(
        ['Equipo auditor', 'Rol', 'Área'],
        data.team.map((t) => [esc(t.name), esc(t.roleLabel ?? ''), esc(t.area ?? '')]),
        'Sin equipo auditor registrado.',
      ),
  );

  // §8 — Sección 2: Resumen ejecutivo (sin inventar cumplimiento si no_score).
  const s = data.summary;
  const complianceRows: string[][] = s.hasCompliance
    ? [
        ['Cumplimiento', pct(s.compliancePct)],
        ['Conforme', String(s.conforming)],
        ['Parcial', String(s.partial)],
        ['No conforme', String(s.nonConforming)],
        ['Críticos incumplidos', String(s.criticalUnmet)],
        ['Banda de riesgo', esc(s.riskLabel ?? EMPTY)],
      ]
    : [];
  const summarySection = section(
    '2. Resumen ejecutivo',
    table(
      ['Indicador', 'Valor'],
      [
        ['Requisitos', String(s.requirements)],
        ['Evaluados', String(s.evaluated)],
        ['Pendientes', String(s.pending)],
        ['No aplica', String(s.notApplicable)],
        ['Progreso', pct(s.progressPct)],
        ...complianceRows,
      ],
    ) +
      (s.hasCompliance
        ? ''
        : empty('El marco no define puntuación de cumplimiento: se reporta sólo el progreso.')),
  );

  // §9 — Sección 3: Resultados por sección (orden real del FrameworkVersion).
  const sectionsSection = section(
    '3. Resultados por sección',
    table(
      ['Sección', 'Requisitos', 'Evaluados', 'Pendientes', 'Cumplimiento', 'NC', 'Observaciones'],
      data.sections.map((sec) => [
        esc([sec.code, sec.title].filter(Boolean).join(' · ')),
        String(sec.requirements),
        String(sec.evaluated),
        String(sec.pending),
        pct(sec.compliancePct),
        String(sec.nonConforming),
        String(sec.observations),
      ]),
      'Sin secciones evaluables.',
    ),
  );

  // §10 — Sección 4: Detalle de requisitos (resultado, no guía del auditor).
  const requirementsSection = section(
    '4. Detalle de requisitos',
    table(
      ['Código', 'Requisito', 'Resultado', 'Comentario', 'Evidencia', 'Verif. campo', 'Evaluación'],
      data.requirements.map((r) => [
        esc(r.code),
        esc(r.title),
        esc(r.resultLabel),
        esc(r.comment ?? ''),
        esc(r.foundEvidence ?? ''),
        r.fieldVerification ? 'Sí' : '',
        esc([r.lastEvaluatedAt, r.lastEvaluatedBy].filter(Boolean).join(' · ')),
      ]),
      'Sin requisitos en el checklist.',
    ),
  );

  // §11 — Sección 5: Hallazgos.
  const findingsSection = section(
    '5. Hallazgos',
    table(
      [
        'Folio',
        'Requisito',
        'Clasificación',
        'Severidad',
        'Descripción',
        'Evidencia',
        'Estado',
        'CAPA',
      ],
      data.findings.map((f) => [
        esc(f.folio),
        esc(f.requirementCode ?? ''),
        esc(f.classificationLabel),
        esc(f.severityLabel),
        esc(f.description ?? ''),
        esc(f.objectiveEvidence ?? ''),
        esc(f.statusLabel),
        esc(
          f.capaFolio
            ? `${f.capaFolio}${f.capaStatusLabel ? ` (${f.capaStatusLabel})` : ''}`
            : 'Sin CAPA',
        ),
      ]),
      'Sin hallazgos registrados.',
    ),
  );

  // §12 — Sección 6: Evidencia (resumen, sin binarios).
  const evidenceSection = section(
    '6. Evidencia',
    table(
      ['Tipo', 'Descripción', 'Fuente', 'Requisito', 'Referencia', 'Registró', 'Fecha'],
      data.evidence.map((e) => [
        esc(e.typeLabel),
        esc(e.description),
        esc(e.source ?? ''),
        esc(e.requirementCode ?? ''),
        esc(e.reference ?? ''),
        esc(e.addedBy ?? ''),
        esc(e.addedAt ?? ''),
      ]),
      'Sin evidencia registrada.',
    ),
  );

  // §13 — Sección 7: CAPA relacionadas (referencia, no 8D completo).
  const capaBody =
    table(
      ['CAPA', 'Hallazgo', 'Estado', 'Responsable', 'Fecha objetivo', 'Eficacia'],
      data.capas.map((c) => [
        esc(c.capaFolio + (c.inconsistent ? ' ⚠' : '')),
        esc(c.findingFolio ?? ''),
        esc(c.statusLabel),
        esc(c.ownerName ?? ''),
        esc(c.dueDate ?? ''),
        esc(c.effectivenessLabel ?? ''),
      ]),
      'Sin CAPA originadas por esta auditoría.',
    ) +
    (data.integrityWarnings.length
      ? `<div class="doc-render__note">${data.integrityWarnings.map((w) => `<p>⚠ ${esc(w)}</p>`).join('')}</div>`
      : '');
  const capaSection = section('7. CAPA relacionadas', capaBody);

  // §14 — Sección 8: Conclusiones (datos estructurados, nunca IA).
  const openNote = data.openItemsNote
    ? `<p class="doc-render__note">Las acciones correctivas pueden continuar posteriormente al cierre de la auditoría.</p>`
    : '';
  const conclusionsSection = section(
    '8. Conclusiones',
    field('Resumen ejecutivo', data.conclusions.executiveSummary) +
      field('Conclusión', data.conclusions.conclusion) +
      field('¿Requiere seguimiento?', data.conclusions.followUpRequired ? 'Sí' : 'No', EMPTY) +
      openNote,
  );

  const footer = `<footer class="doc-render__footer">
    <p class="doc-render__confidential">DOCUMENTO CONTROLADO Y CONFIDENCIAL</p>
    <p>Informe de auditoría de «${esc(org)}». Generado el ${esc(data.generatedAtLabel)}. Prohibida su reproducción total o parcial sin autorización.</p>
  </footer>`;

  const wm = data.watermark ? watermarkHtml() : '';

  return `<article class="doc-render doc-render--design-c3-modern doc-report audit-report">${wm}${header}${identification}${summarySection}${sectionsSection}${requirementsSection}${findingsSection}${evidenceSection}${capaSection}${conclusionsSection}${footer}</article>`;
}

function fechasLabel(a: AuditReportAudit): string {
  if (a.startedAt) return `Inicio ${a.startedAt}${a.endedAt ? ` · Fin ${a.endedAt}` : ''}`;
  if (a.plannedDate) return `Planeada ${a.plannedDate}`;
  return '';
}

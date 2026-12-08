/**
 * ISO 9001:2015 — metadatos, versión, scoring y procedencia del Framework Package.
 *
 * Fuente funcional: catálogo interno de auditoría SGC ISO 9001 entregado por el
 * cliente. El texto normativo de los requisitos (ver `requirements/`) es PARÁFRASIS
 * propia; este package NO reproduce el texto oficial de la norma ISO 9001:2015
 * (propiedad de ISO). No sustituye a la norma ni constituye certificación.
 */

import type { FrameworkMeta, FrameworkVersionMeta, ScoringConfig } from '@/features/audit-engine';
import type { SourceMetadata } from '@/features/audit-engine/persistence';

export const ISO_9001_2015_META: FrameworkMeta = {
  code: 'ISO9001',
  name: 'ISO 9001',
  publisher: 'ISO',
  category: 'quality',
  description:
    'Sistema de gestión de la calidad. Catálogo de auditoría versionado (capítulos 4–10) con ' +
    'guía práctica de evidencia, preguntas de auditoría, brechas frecuentes y no conformidades ' +
    'posibles. El texto normativo es paráfrasis propia; no reproduce el estándar oficial.',
};

export const ISO_9001_2015_VERSION: FrameworkVersionMeta = {
  versionLabel: '2015',
  edition: 'ISO 9001:2015 (incluye Enmienda 1:2024 — cambio climático)',
  // effectiveDate se OMITE a propósito: la fuente funcional no transporta una fecha
  // de entrada en vigor y no se inventa (ver AUDIT-004 — regla «no inventar datos»).
  status: 'published',
  sourceReference:
    'Marco de referencia público ISO 9001:2015 + Enmienda 1:2024; contenido parafraseado con ' +
    'fines de auditoría. No reproduce el texto normativo oficial.',
};

/**
 * Scoring «tipo ISO» del package, expresado sobre los códigos de resultado del
 * checklist de ejecución (identidad con `AuditChecklistItem.result`):
 *   Cumple=1 · Cumple parcialmente=0.5 · No cumple=0 · No aplica=excluido ·
 *   No evaluado / evidencia insuficiente / verificación en campo = pendientes.
 * Progreso ≠ cumplimiento. Bandas de riesgo 90/75/50 alineadas con el motor de
 * diagnósticos. Un requisito crítico incumplido eleva el riesgo (criticalRaisesRiskBelow=1);
 * ISO 9001 no declara criticidad por requisito, por lo que ninguno es crítico en este package.
 */
export const ISO_9001_2015_SCORING: ScoringConfig = {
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

/**
 * Procedencia persistida en `TemplateVersion.sourceMetadata` (lista blanca
 * validada por `validateSourceMetadata`). Deja trazable el origen, la licencia y
 * que el texto normativo es paráfrasis.
 */
export const ISO_9001_2015_SOURCE_METADATA: SourceMetadata = {
  sourceType: 'framework_package',
  sourceReference: 'ISO 9001:2015 (Enmienda 1:2024). Capítulos 4–10, 65 requisitos.',
  publisher: 'ISO',
  licenseNote:
    'El estándar oficial ISO 9001:2015 es propiedad de ISO y debe adquirirse por separado. ' +
    'Este package parafrasea el texto normativo con fines de auditoría; no lo reproduce ni ' +
    'constituye certificación.',
  contentProvenance:
    'Catálogo funcional interno de auditoría SGC ISO 9001 entregado por el cliente: guía ' +
    'práctica (documentos, registros, preguntas, no conformidades posibles, brechas, ' +
    'indicadores, evidencia) conservada; texto normativo parafraseado.',
  packageVersion: '1.0.0',
  notes:
    'Scoring Cumple=1 / Parcial=0.5 / No cumple=0 / No aplica excluido / pendientes no puntúan. ' +
    'Diseño y desarrollo (8.3) puede marcarse No aplica con justificación en el alcance (4.3); ' +
    'nunca de forma automática. Las NOTA SECTORIAL (sector alimentario) son buenas prácticas, ' +
    'no requisitos de la norma.',
};

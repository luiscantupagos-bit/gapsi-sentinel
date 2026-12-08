/**
 * ISO 9001:2015 — primer Framework Package REAL del Audit Engine.
 *
 * Ensambla metadatos + versión + scoring + secciones (4–10) + 65 requisitos en un
 * `FrameworkPackage` y lo VALIDA en tiempo de módulo con `parseFrameworkPackage`
 * (sin bypass ni casts): si el contenido no cumple el contrato, el módulo falla al
 * cargar. Se importa como catálogo MAESTRO mediante el importer de AUDIT-002.
 *
 * Catálogo ≠ ejecución: este archivo describe QUÉ se audita; la ejecución concreta
 * (Audit + snapshots + checklist) vive en el motor de ejecución (AUDIT-003).
 *
 * Alcance AUDIT-004: ISO 9001:2015 (con Enmienda 1:2024). La transición a
 * ISO 9001:2026 es AUDIT-008 y NO forma parte de este package.
 */

import { parseFrameworkPackage, type FrameworkPackage } from '@/features/audit-engine';
import { ISO_9001_2015_META, ISO_9001_2015_SCORING, ISO_9001_2015_VERSION } from './meta';
import { ISO_9001_2015_SECTIONS } from './sections';
import { ISO_9001_2015_REQUIREMENTS } from './requirements';

const DRAFT: FrameworkPackage = {
  framework: ISO_9001_2015_META,
  version: ISO_9001_2015_VERSION,
  scoring: ISO_9001_2015_SCORING,
  sections: ISO_9001_2015_SECTIONS,
  requirements: ISO_9001_2015_REQUIREMENTS,
};

/**
 * Package ISO 9001:2015 validado. Lanza `FrameworkPackageError` al cargar el
 * módulo si el contenido es inválido (garantía: lo importado siempre cumple el
 * contrato universal).
 */
export const ISO_9001_2015_PACKAGE: FrameworkPackage = parseFrameworkPackage(DRAFT);

export { ISO_9001_2015_SOURCE_METADATA } from './meta';

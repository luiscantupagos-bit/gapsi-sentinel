# ISO 9001:2015 — Trazabilidad de fuente y licencia (AUDIT-004)

## Fuente funcional

El package se construyó a partir de la **fuente funcional entregada por el cliente**:
un catálogo de auditoría SGC ISO 9001 embebido como datos JSON (`<script
type="application/json" id="d-cat">`) en la herramienta HTML de referencia del
cliente. Esa fuente contiene, por cláusula: el texto normativo, la información
documentada, la guía de auditor (evidencia, documentos, registros, entrevistas,
observación, indicadores, evidencia aceptable, brechas frecuentes, no conformidades
posibles), las preguntas de auditoría, los procesos relacionados y una nota del
sector alimentario.

El catálogo se extrajo como **dato** (nunca se ejecutó el HTML) y se transformó, una
sola vez en tiempo de construcción, a archivos TypeScript del repositorio. El package
resultante **no depende en runtime** de la fuente: los datos quedan horneados en
`src/framework-packages/iso9001/`.

## Qué se parafrasea y qué se conserva

- **Texto normativo (`summary`, `requirementText`): PARÁFRASIS propia.** El texto
  oficial de ISO 9001:2015 es propiedad de ISO y está protegido por derechos de autor.
  No se reproduce: cada obligación se reexpresa con redacción propia que preserva el
  sentido y la profundidad. La generación falla si falta la paráfrasis de alguna
  cláusula (evita filtrar texto literal).
- **Guía práctica: se CONSERVA de la fuente.** Documentos, registros, entrevistas,
  observación, indicadores, evidencia aceptable, brechas, no conformidades posibles,
  evidencia sugerida, preguntas y procesos son material práctico de auditoría del
  autor de la herramienta (no texto normativo de ISO) y el cliente lo entregó como
  fuente a preservar.

## Mapeo campo a campo (fuente → contrato `RequirementDefinition`)

| Fuente (`d-cat`)            | Contrato                     | Tratamiento                               |
| --------------------------- | ---------------------------- | ----------------------------------------- |
| `req[].t` (texto normativo) | `summary`, `requirementText` | **parafraseado**                          |
| `info_doc`                  | `documentedInformation`      | conservado                                |
| `auditor.evidencia`         | `expectedEvidence` (unido)   | conservado                                |
| `auditor.documentos`        | `documents`                  | conservado                                |
| `auditor.registros`         | `records`                    | conservado                                |
| `auditor.entrevistas`       | `interviews`                 | conservado                                |
| `auditor.observar`          | `observations`               | conservado                                |
| `auditor.indicadores`       | `indicators`                 | conservado                                |
| `auditor.aceptable`         | `acceptableEvidence`         | conservado                                |
| `auditor.brechas`           | `commonGaps`                 | conservado                                |
| `auditor.nc`                | `possibleNonconformities`    | conservado (guía, no hallazgo)            |
| `evidencia_sugerida`        | `suggestedEvidence`          | conservado                                |
| `preguntas`                 | `auditQuestions`             | conservado (guía, no puntuable)           |
| `procesos`                  | `relatedProcesses`           | conservado                                |
| `nota_alimentaria`          | `sectorNotes`                | conservado, prefijo `NOTA SECTORIAL`      |
| (8.3.x)                     | `applicabilityRule`          | **declarado** por AUDIT-004               |
| —                           | `critical`                   | `false` (la fuente no declara criticidad) |

Identidad lógica: `logicalId = iso9001-2015-<código-con-guiones>`; sección
`iso9001-2015-sec-<capítulo>`; `code` = código de cláusula; `position` = orden global
1..65 en orden de cláusula.

## Licencia y límites

- El estándar oficial **ISO 9001:2015 es propiedad de ISO** y debe adquirirse por
  separado. Este package **no lo reproduce** ni lo sustituye.
- La herramienta **no constituye certificación** ISO.
- La **Enmienda 1:2024** (cambio climático) se refleja en las cláusulas 4.1 y 4.2 como
  paráfrasis; la edición se declara en `version.edition` y `sourceMetadata`.
- Procedencia persistida en `TemplateVersion.sourceMetadata` (lista blanca validada):
  `sourceType`, `sourceReference`, `publisher` (ISO), `licenseNote`,
  `contentProvenance`, `packageVersion` (1.0.0), `notes`.

## Reconstrucción

Los archivos de requisitos (`requirements/chapter-04.ts` … `chapter-10.ts`),
`sections.ts` y el ensamblado se generaron con un script de construcción a partir del
catálogo de la fuente + el mapa de paráfrasis propio. Para regenerarlos ante una nueva
edición, se repite esa transformación; el package publicado permanece inmutable y una
edición nueva exige una **etiqueta de versión nueva** (el importer rechaza sobrescribir
una etiqueta existente con contenido distinto).

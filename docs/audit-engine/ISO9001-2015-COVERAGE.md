# ISO 9001:2015 — Cobertura del Framework Package (AUDIT-004)

Primer Framework Package **real** del Audit Engine. Convierte el catálogo funcional
de auditoría SGC ISO 9001 (fuente entregada por el cliente) en contenido versionado
e importable por el importer de AUDIT-002, sin modelos ni motores paralelos.

- **Framework:** `ISO9001` — «ISO 9001» · publisher `ISO` · categoría `quality`
- **Versión:** `2015` (edición «ISO 9001:2015 (incluye Enmienda 1:2024 — cambio
  climático)»), estado `published`. **Sin `effectiveDate`** (la fuente no la aporta;
  no se inventa).
- **Paquete:** `packageVersion` 1.0.0 · scope **master**
- **Alcance:** capítulos **4–10** (65 requisitos). La transición a ISO 9001:2026 es
  **AUDIT-008** y NO forma parte de este package.
- **Fuente / código:** `src/framework-packages/iso9001/` (meta, secciones y
  requisitos por capítulo generados; ver [ISO9001-2015-SOURCE.md](./ISO9001-2015-SOURCE.md)).

## Secciones (capítulos de la norma)

| Código    | Sección                     | Requisitos |
| --------- | --------------------------- | ---------- |
| 4         | Contexto de la organización | 5          |
| 5         | Liderazgo                   | 5          |
| 6         | Planificación               | 5          |
| 7         | Apoyo                       | 14         |
| 8         | Operación                   | 24         |
| 9         | Evaluación del desempeño    | 8          |
| 10        | Mejora                      | 4          |
| **Total** |                             | **65**     |

Requisitos de 4.1 a 10.3 (incluye desgloses: 4.4.1/4.4.2, 5.1.1/5.1.2, 7.1.5.1/7.1.5.2,
7.5.3.1/7.5.3.2, 8.2.3.1/8.2.3.2, 8.3.1–8.3.6, 8.4.1–8.4.3, 8.5.1–8.5.6, 8.7.1/8.7.2,
9.1.1–9.1.3, 9.2.1/9.2.2, 9.3.1–9.3.3, 10.2.1/10.2.2).

## Cobertura de guía por requisito (65/65 salvo lo indicado)

| Campo del contrato            | Origen en la fuente                       | Requisitos con dato |
| ----------------------------- | ----------------------------------------- | ------------------- |
| `summary` + `requirementText` | **paráfrasis propia** del texto normativo | 65 / 65             |
| `documentedInformation`       | `info_doc`                                | 65 / 65             |
| `expectedEvidence`            | `auditor.evidencia`                       | 65 / 65             |
| `documents`                   | `auditor.documentos`                      | 65 / 65             |
| `records`                     | `auditor.registros`                       | 65 / 65             |
| `interviews`                  | `auditor.entrevistas`                     | 65 / 65             |
| `observations`                | `auditor.observar`                        | 65 / 65             |
| `indicators`                  | `auditor.indicadores`                     | 65 / 65             |
| `acceptableEvidence`          | `auditor.aceptable`                       | 65 / 65             |
| `commonGaps`                  | `auditor.brechas`                         | 65 / 65             |
| `possibleNonconformities`     | `auditor.nc`                              | 65 / 65             |
| `suggestedEvidence`           | `evidencia_sugerida`                      | 65 / 65             |
| `auditQuestions`              | `preguntas`                               | 65 / 65             |
| `relatedProcesses`            | `procesos`                                | 65 / 65             |
| `sectorNotes`                 | `nota_alimentaria`                        | 25 / 65             |
| `applicabilityRule`           | declarada para 8.3.x                      | 6 / 65              |

## Scoring (configuración del package, no regla global del motor)

`method: weighted_status` sobre los códigos de resultado del checklist de ejecución
(identidad con `AuditChecklistItem.result`):

| Resultado                       | Comportamiento            | Fracción |
| ------------------------------- | ------------------------- | -------- |
| `conforme` (Cumple)             | puntúa                    | 1        |
| `parcial` (Cumple parcialmente) | puntúa                    | 0.5      |
| `no_conforme` (No cumple)       | puntúa                    | 0        |
| `no_aplica`                     | excluido del cumplimiento | —        |
| `no_evaluado`                   | pendiente                 | —        |
| `evidencia_insuficiente`        | pendiente                 | —        |
| `verificacion_campo`            | pendiente                 | —        |

Bandas de riesgo 90/75/50. ISO 9001 **no declara criticidad por requisito**, por lo
que `critical` es `false` en los 65 (no se inventa). **Progreso ≠ cumplimiento**.

## Decisiones de modelado (trazables al encargo AUDIT-004)

- **Preguntas de guía ≠ preguntas puntuables.** `auditQuestions` es orientación
  textual; el package NO genera `TemplateQuestion` puntuables. La evaluación es por
  **requisito**, no por pregunta (`questions: []`).
- **Notas sectoriales ≠ requisito ISO.** `nota_alimentaria` se guarda como
  `sectorNotes` con prefijo `NOTA SECTORIAL (sector alimentario): …`; es buena
  práctica del sector, **no se puntúa** como requisito de la norma.
- **No conformidades posibles = guía, no hallazgos.** `possibleNonconformities`
  orienta al auditor; NO crea `AuditFinding` automáticos (la separación
  evaluación↔hallazgo de AUDIT-001/003 se respeta).
- **8.3 Diseño y desarrollo = aplicabilidad declarada, no auto-marcada.** Los 6
  requisitos 8.3.x llevan `applicabilityRule`: pueden marcarse «No aplica» con
  justificación en el alcance (4.3), pero **nunca** de forma automática (decisión
  humana documentada).
- **Información documentada.** `documentedInformation` distingue qué exige la norma
  conservar/mantener frente a lo que la organización determina.
- **Procedencia persistida.** `sourceMetadata` (lista blanca) deja trazable origen,
  licencia y que el texto normativo es paráfrasis.

## Verificación

- **Pura:** `tests/framework-iso9001-package.test.ts` (15 casos): contrato,
  secciones/requisitos, scoring, profundidad, distinciones, determinismo, procedencia.
- **Importación (DB):** `tests/db/framework-iso9001-import.test.ts` (5 casos): master,
  hash determinista, idempotencia, conflicto por etiqueta, round-trip de
  scoring/sourceMetadata/guía.
- **Ejecución E2E (DB):** `tests/db/framework-iso9001-execution.test.ts`: prepara 65
  requisitos, evalúa muestra (conforme/parcial/no conforme/no aplica justificado),
  evidencia, hallazgo→CAPA, score conectado (progreso ≠ cumplimiento) y **no completa**
  con requisitos pendientes (sin compleción falsa).
- **Seed/demo:** `seedFrameworkPackages()` importa el master ISO 9001 (idempotente).

> Este package parafrasea el texto normativo con fines de auditoría; **no reproduce**
> el estándar oficial ISO 9001:2015 (propiedad de ISO) ni constituye certificación.

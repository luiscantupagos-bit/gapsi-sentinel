# HACCP-007 — Plan HACCP formal / salida documental completa

## Objetivo

Generar el **Plan HACCP formal** (documento imprimible / PDF) a partir de los datos
estructurados ya existentes del workspace HACCP. **El workspace es la fuente de verdad;
el plan formal es la representación documental de una VERSIÓN EXACTA.** No se crea un
editor paralelo, no se duplica la información HACCP ni se crea un segundo sistema documental.

## Regla metodológica

El documento conserva los **12 pasos** (aunque el workspace tenga 11 pestañas):

- **5 pasos preliminares**: 1 Equipo HACCP · 2 Descripción del producto · 3 Uso previsto ·
  4 Elaboración del diagrama de flujo · **5 Confirmación in situ del diagrama** (sección propia
  en el documento, aunque en la UI comparta pestaña con el paso 4).
- **7 principios**: 6 Análisis de peligros · 7 Determinación de PCC · 8 Límites críticos ·
  9 Sistema de monitoreo · 10 Acciones correctivas · 11 Validación y verificación ·
  12 Registros y documentación.

## Arquitectura y decisión clave

### Motor documental reutilizado (no paralelo)

Se reutiliza el motor de páginas existente `PaginatedDocument` (`src/app/dashboard/documents/
[documentId]/_components/PaginatedDocument.tsx`), igual que el reporte CAPA 8D. Ese motor pagina
una **cadena HTML** con estructura `.doc-render` en hojas físicas Carta/A4: header completo en la
hoja 1, header compacto en 2..N, footer con «Página X de Y» en todas, **corte de tablas por filas
con `thead` repetido**, y marca de agua clonada por hoja (sobre todo el contenido, `pointer-events:none`).

**Decisión (registrada): builder de HTML, no composición de componentes React.**
El motor sólo pagina/parte cadenas HTML con `.doc-render__section` y `.doc-render__table`. Los
componentes `*View` del workspace son tarjetas que **no** se parten por filas, lo que haría
imposible cumplir los requisitos de paginación de tablas largas (partir por filas, `thead`
repetido, 0 overflow / 0 clipping). Por eso —siguiendo el precedente probado del reporte CAPA 8D
(`renderCapaReportHtml`)— la salida se construye con un renderer **puro** de HTML
(`renderHaccpPlanReportHtml`) que **reutiliza toda la lógica de dominio** (labels, escalas de
riesgo, árbol P1-P8, completitudes, DTOs) sin duplicar reglas. «No duplicar» se cumple a nivel de
lógica/labels/estructura, no incrustando React.

**Regla de paginación aprendida:** cada sección de nivel superior debe contener **a lo sumo una
tabla**; el contenido alto (varias tablas, descripción de etapas) se divide en varias
`.doc-render__section` para que el motor pagine cada una. La descripción de etapas se emite como un
**bloque compacto por etapa** (como `HaccpProcessStageDescriptionView`), evitando filas gigantes
que se recorten. Verificado en navegador: 0 overflow horizontal, 0 clipping.

### Componentes

- `src/server/haccp-report.ts` — `buildHaccpFormalPlan(organizationId, planId, planVersionId)`:
  carga UNA versión exacta (no `activeVersion`) y arma el DTO. `defaultHaccpReportVersionId` elige
  la vigente cuando la ruta no pide versión.
- `src/features/haccp/haccp-report.ts` — puro: DTO `HaccpFormalPlanData`, `computeHaccpReadiness`
  (estado de los 12 pasos) y `renderHaccpPlanReportHtml` (HTML `.doc-render`).
- Ruta `src/app/dashboard/haccp/[planId]/report/page.tsx` — `?version=<planVersionId>` (versión
  exacta; sin parámetro = vigente). `?print=0` = vista previa sin abrir el diálogo de impresión.
- CTA «Vista previa del Plan HACCP» en `HaccpWorkspace` (siempre permitida; no bloquea).
- `PrintControls` gana `autoPrint?: boolean` (default `true`) para la vista previa.

## Versión exacta e histórico (§5/§6/§33)

- El builder recibe `planVersionId` y valida **misma organización + mismo plan** (RLS + filtros
  explícitos). Cross-tenant o versión ajena → `HaccpNotFoundError` → 404.
- Todas las tablas hijas son _version-owned_: se consultan por `planVersionId` en un solo fan-out
  (`Promise.all`), sin N+1. La única excepción son las ocurrencias de verificación (históricas por
  `planId`). No se usan los loaders `get*` (que fuerzan `activeVersion`).
- **Snapshot P1-P8 (crítico):** el árbol de decisión se imprime desde el snapshot de ESA
  evaluación (`method_key`, `method_version`, `answers[].questionId/questionText/answer`,
  `classification`, `justification`). **Nunca** se reconstruye contra `DEFAULT_DECISION_TREE`
  vigente. Desenlace `controlled_elsewhere` → «Controlado en otra etapa» + etapa/medida que
  controla; no genera plan de control.

## Estado de preparación (readiness)

`computeHaccpReadiness` evalúa metodológicamente los 12 pasos (Completo / Parcial / Pendiente /
Revisión requerida) y **no maquilla**: refleja pendientes reales (entradas/etapas sin análisis,
flujo sin confirmar, PCC/PPRO sin plan completo, límites por definir, monitoreo sin registro,
validación/verificación pendientes). El paso 4 (flujo) y 5 (in situ) se evalúan por separado.
La vista previa **siempre está permitida** (no hay gate de bloqueo; ver follow-ups).

## Migraciones

**Ninguna.** HACCP-007 es builder + render + output. El único cambio de contrato es la nueva
prop opcional `autoPrint` de `PrintControls` (retrocompatible).

## Pruebas

- Unit (`tests/haccp-report.test.ts`): orden de los 12 pasos, paso 5 propio, sin «Mapa de proceso»/
  SIPOC, camino P1-P8 desde snapshot, snapshot histórico (texto original, no el vigente),
  `controlled_elsewhere`, corrección≠disposición≠acción correctiva, estados vacíos, marca de agua,
  sin UUID, readiness.
- DB (`tests/db/haccp-report.test.ts`): versión exacta, snapshot P1-P8, readiness, DENY cross-tenant,
  DENY versión ajena, aislamiento por versión (v1 tras crear v2).
- UI (`tests/haccp-report-ui.test.ts`): ruta reutiliza `PaginatedDocument`/`PrintControls` y
  soporta `?version=`; CTA en el workspace; los 12 títulos presentes; sin «Mapa de proceso»/SIPOC.
- Smoke en navegador: 20 hojas, header completo/​compacto, footer con «Página X de Y», readiness
  real, P1-P8 (Salmonella → PPRO desde snapshot), **0 overflow / 0 clipping**.

## Follow-ups registrados (no implementados)

- HACCP-MONITORING-EXECUTION (registros operativos de monitoreo).
- RECORD-EVIDENCE-UPLOAD, RECORD-AMENDMENT.
- **HACCP-PUBLISH-READINESS-GATE** (bloqueo de publicación por readiness; hoy la vista previa nunca
  bloquea).
- Integración de no conformidades de verificación; notificaciones.

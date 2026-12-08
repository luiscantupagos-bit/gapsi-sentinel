# AUDIT-007 — Informe formal de auditoría

Representación **documental e imprimible** (vista previa web + impresión/PDF del
navegador) de una auditoría, reutilizando el **mismo motor de páginas**
(`PaginatedDocument`) y el estilo documental `.doc-render` que ya emplean el Plan
HACCP formal (HACCP-007) y el reporte CAPA 8D. No se introduce ningún sistema de
impresión nuevo.

## Principio rector

El **workspace de ejecución es la fuente de verdad**. El informe es sólo una
lectura formal de la auditoría a partir de sus **snapshots inmutables** y de la
**versión de marco EXACTA ligada** (`templateVersionId`), nunca del catálogo
«actual». Por eso el informe es **reproducible** e históricamente estable: publicar
una versión posterior del marco no cambia un informe ya emitido.

El informe es **resultado, no manual de auditoría**: imprime el resultado por
requisito (y el comentario/evidencia registrados), no la guía completa del auditor.
No hay conclusiones generadas por IA: los textos de conclusión provienen de campos
estructurados existentes (`executiveSummary`, `conclusion`, `followUpRequired`).

## Arquitectura

```
getAuditWorkspace ─┐
getAuditDetail ────┤
getOrganizationProfile ──┤──▶ buildAuditFormalReport ──▶ AuditFormalReportData ──▶ renderAuditReportHtml ──▶ PaginatedDocument
checkFindingCapaIntegrity ┘        (src/server/audit-report.ts)      (DTO puro)        (src/features/audits/audit-report.ts)
```

- **`src/server/audit-report.ts` · `buildAuditFormalReport(organizationId, userId, auditId)`**
  Compone el DTO en pocas consultas en bloque (sin N+1): reutiliza
  `getAuditWorkspace` (requisitos desde snapshot, guía/puntuación desde la versión
  ligada, hallazgos, evidencia), `getAuditDetail` (objetivo/criterios/equipo/
  conclusión), `getOrganizationProfile` (nombre + logo), una consulta de CAPA
  (folio/estado/responsable/fecha objetivo) + su última revisión de eficacia, los
  nombres de responsables en bloque, y `checkFindingCapaIntegrity` para las
  advertencias de §24. Mapea todas las etiquetas (checklist, hallazgo, CAPA,
  eficacia, estado/tipo de auditoría, banda de riesgo) a texto antes de renderizar.
- **`src/features/audits/audit-report.ts` · `renderAuditReportHtml(data)`**
  Renderer **puro y determinista** (sin Prisma, testeable). Emite un `<article
class="doc-render … audit-report">` con encabezado + 8 secciones + pie, y marca de
  agua opcional. Escapa todo el contenido (anti-inyección). Una tabla por sección
  (contrato del motor: parte filas repitiendo `<thead>`).
- **`src/app/dashboard/audits/[auditId]/report/page.tsx`**
  Ruta de servidor: `requireServerSession` → `buildAuditFormalReport` →
  `renderAuditReportHtml` → `<PrintControls>` + `<PaginatedDocument pageSize="letter">`.
  `?print=0` = sólo vista previa (no abre el diálogo de impresión). Organización
  ajena → `AuditWorkspaceNotFoundError` → `notFound()` (404).
- **CTA** «Reporte formal» en el encabezado del workspace de ejecución
  (`AuditWorkspace.tsx`), abre la vista previa en pestaña nueva. Sin rediseño del
  workspace.

## Secciones del informe

1. **Identificación** — objetivo, alcance, criterios, área/proceso, equipo auditor.
2. **Resumen ejecutivo** — requisitos/evaluados/pendientes/no aplica/progreso; si el
   marco tiene puntuación, además cumplimiento/conforme/parcial/NC/críticos/riesgo.
   Si `hasCompliance=false` **no inventa cumplimiento**: reporta sólo progreso.
3. **Resultados por sección** — en el orden real del FrameworkVersion.
4. **Detalle de requisitos** — código, requisito, resultado, comentario, evidencia
   hallada, verificación en campo, última evaluación (fecha · autor).
5. **Hallazgos** — folio, requisito, clasificación, severidad, descripción,
   evidencia objetiva, estado y CAPA (folio + estado).
6. **Evidencia** — tipo, descripción, fuente, requisito, referencia, fecha. (Ver
   DATA-GAP «Registró».)
7. **CAPA relacionadas** — folio, hallazgo, estado, responsable, fecha objetivo,
   eficacia. Referencia, no 8D completo. CAPA inconsistente marcada con `⚠` y
   advertencias técnicas (nunca inventa datos: §24).
8. **Conclusiones** — resumen ejecutivo, conclusión y seguimiento (campos
   estructurados). Si hay hallazgos/CAPA abiertos, nota: «Las acciones correctivas
   pueden continuar posteriormente al cierre de la auditoría.»

## Marca de agua (§6)

`watermark = null` (informe limpio) sólo para estados **`completed`** y **`closed`**.
Cualquier otro estado (borrador/planeada/en curso/en revisión/seguimiento/cancelada)
imprime **«BORRADOR — NO CONTROLADO»**. La vista previa nunca se bloquea (§21).

## Integridad hallazgo↔CAPA (§24)

`buildAuditFormalReport` marca `inconsistent: true` en una CAPA cuyo back-link no
coincide con el hallazgo que la referencia, y agrega mensajes de
`checkFindingCapaIntegrity` a `integrityWarnings`. **Nunca inventa** una CAPA ni
repara en silencio: muestra la relación tal cual y advierte.

## DATA-GAP

- **Evidencia «Registró» (autor)**: `AuditEvidence` no almacena quién añadió la
  evidencia (sólo `createdAt`). La columna «Registró» queda vacía. **No se migra el
  esquema** (§32); si se requiere, es un cambio aditivo futuro (`created_by` en
  `AuditEvidence`) a autorizar por separado.

## Pruebas

- **`tests/audit-report.test.ts`** (puro, 10): estructura `.doc-render` + 8 secciones,
  marca de agua presente/ausente, con puntuación vs no_score (no inventa
  cumplimiento), orden de secciones, hallazgos + CAPA + nota de continuidad, CAPA
  inconsistente + advertencias, escape anti-inyección, estados vacíos.
- **`tests/db/audit-report.test.ts`** (BD, 6): auditoría exacta (folio/orden/
  cumplimiento/títulos desde snapshot), aislamiento por organización (→ 404),
  hallazgos + CAPA relacionadas resueltos, auditoría cerrada con CAPA abierta (sin
  marca + nota), borrador con marca, **integridad histórica** (publicar versión
  posterior no altera el informe).

## Migraciones / esquema

**0 migraciones, 0 cambios de esquema, 0 dependencias nuevas.**

# AUDIT-005 — Workspace universal de ejecución de auditoría

Expone en una **UX profesional** lo que AUDIT-001..004 ya resolvieron (framework,
versionado, persistencia, snapshots inmutables, checklist, scoring
progreso≠cumplimiento, evidencia, hallazgos, CAPA, compleción). **No reimplementa
reglas en el frontend**: toda escritura pasa por las server actions del dominio y
toda regla sensible la valida el servidor.

**ISO 9001 es sólo contenido** (un `FrameworkVersion` importado como package). El
workspace es **universal**: sirve para cualquier marco. Componentes nombrados de
forma neutral (`AuditWorkspace`, `AuditSectionNav`, `AuditRequirementCard`,
`AuditFindingDrawer`), nunca `Iso9001*`.

**0 migraciones / 0 cambios de schema.** Cambios aditivos mínimos en la capa de
servicios/acciones (campos ya soportados por el dominio) descritos abajo.

## Ruta

```
/dashboard/audits/[auditId]/execute   (ruta real existente; NO se creó /iso9001-audit)
```

- `page.tsx` (server): sesión → `getAuditWorkspace(orgId, userId, auditId)` → `<AuditWorkspace data />`.
- `loading.tsx` (server): skeleton (encabezado + pestañas + índice/tarjeta).
- `_components/*` (client): orquestador y vistas.

## Loader compuesto — `src/server/audit-workspace.ts`

`getAuditWorkspace` arma **en pocas consultas en bloque (sin N+1)**:

- **Identidad/encabezado**: `getAuditDetail` (folio, tipo, sitio, auditor líder,
  fechas, estado, solo-lectura, `templateVersionId`).
- **Ejecución**: `getExecutionData` (filas por snapshot: resultado, evidencia,
  comentario, verificación en campo, notas privadas).
- **Puntuación**: `getAuditExecutionSummary` → `ExecutionScore` del motor (global y
  por sección) + `hasCompliance` + CAPA abiertas + código/nombre/versión del marco.
- **Guía rica (integridad histórica)**: una sola consulta a `TemplateRequirement`
  de la **versión EXACTA ligada** (publicada e inmutable por triggers) →
  `readRequirementGuidance`. Nunca se lee el catálogo «actual» (§42/§47).
- **Hallazgos y evidencia**: en bloque, mapeados a su requisito/sección vía
  `snapshotId`/`checklistItemId`.
- **Última evaluación** por requisito: una consulta de historial
  (`auditRequirementHistory`, evento `requirement.result`) + una de nombres.
- **Transiciones válidas**: `AUDIT_STATUSES.filter(canTransitionAudit)` (servidor).
- `perms.canAct = ctx.canAct && !readOnly`.

Aislamiento por organización: `getAuditDetail`/`getExecutionData` usan
`loadScoped(orgId, auditId)`; si no pertenece a la organización lanzan
`AuditNotFoundError` → el loader lo traduce a `AuditWorkspaceNotFoundError` → 404.

## Componentes (universales)

| Componente                                                     | Rol                                                                                                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `AuditWorkspace`                                               | Orquestador: encabezado, pestañas, búsqueda/filtros, layout, drawer.                                                                 |
| `AuditExecutiveSummary`                                        | Progreso **vs** cumplimiento (distintos), distribución real, métricas, resumen por sección clickeable.                               |
| `AuditSectionNav`                                              | Índice por secciones/requisitos desde snapshots (sin hardcode), punto de estado (glifo+color).                                       |
| `AuditRequirementCard`                                         | Tarjeta central: identidad, estado, evaluación, guía, evidencia, hallazgos.                                                          |
| `AuditRequirementEvalForm`                                     | Control segmentado (radios nativos, `role="radiogroup"`) + captura.                                                                  |
| `AuditGuidancePanel`                                           | Qué exige (paráfrasis técnica) · info documentada · guía del auditor · evidencia sugerida · preguntas · **nota sectorial separada**. |
| `AuditEvidencePanel`                                           | Lista + alta de evidencia (reutiliza documentos/fuente externa).                                                                     |
| `AuditFindingForm`                                             | Alta de hallazgo (taxonomía existente); **nunca** auto-crea; sólo sugiere.                                                           |
| `AuditFindingDrawer`                                           | `role="dialog"`, foco atrapado, Escape, retorno de foco; convertir a CAPA idempotente + enlaces.                                     |
| `AuditStateActions`                                            | Transiciones válidas + «Completar» (readiness real del servidor).                                                                    |
| `AuditFindingsView` / `AuditEvidenceView` / `AuditPendingView` | Pestañas de hallazgos/evidencia/pendientes.                                                                                          |
| `WorkspaceActionForm`                                          | Envoltura de server action: al confirmar (`state.ok`) hace `router.refresh()`.                                                       |

## Fuente de verdad y actualización en vivo

Tras cada acción, `WorkspaceActionForm` invoca `router.refresh()`: Next vuelve a
ejecutar la página servidor y re-lee `getAuditWorkspace`, entregando datos frescos
al componente cliente **sin recargar toda la página** y **sin estado de dominio
paralelo** ni UI optimista que sobrescriba en silencio (§28/§29). El guardado es
**explícito** (botón); no hay escritura por tecla.

## Progreso ≠ Cumplimiento (§4.1/§4.2)

- **Progreso**: qué tanto se ha evaluado (`progressPct`).
- **Cumplimiento**: qué tanto es conforme (`compliancePct`), sólo si el método
  puntúa **y** hay base puntuable (`hasCompliance`). Con `no_score` —o sin base
  puntuable todavía— se muestra **sólo progreso**; no se inventa cumplimiento.

## Integridad histórica (§42/§47)

Los textos del requisito provienen del **snapshot inmutable**; la guía rica, de la
**`TemplateVersion` EXACTA ligada** (inmutable por triggers). Modificar otras
versiones del catálogo no altera una auditoría ya preparada.

## Cambios aditivos (sin schema)

- `setResultAction`: ahora reenvía `fieldVerificationRequired` y `privateNotes`
  (campos que `setChecklistResult` ya soportaba; sólo se exponían en UX).
- `completeAuditAction`: nueva server action que reutiliza `completeAudit`
  (readiness real: preparación íntegra + sin pendientes; muestra el motivo exacto
  del servidor, sin atajos).
- `getExecutionData`/`WorkspaceRequirement`: campo aditivo `privateNotes`;
  `WorkspaceRequirement` añade `lastEvaluatedAt`/`lastEvaluatedBy` (del historial).

## Accesibilidad (§36)

- Encabezados semánticos; `role="radiogroup"` con radios nativos (teclado + ARIA).
- Drawer: `role="dialog"`, `aria-modal`, foco inicial, **trampa de foco**, Escape y
  **retorno de foco** al disparador.
- Acordeones y secciones colapsables con `<details>` nativo.
- Estado por **glifo + color** (no sólo color); medidores con valor numérico.
- Estados vacíos explicativos (nunca «—»).

## Responsive (§35)

- ≥961px: encabezado en dos columnas, layout índice (sticky) + tarjeta.
- ≤960px: índice colapsable con botón «Mostrar/Ocultar índice»; encabezado y layout
  en una columna.
- ≤560px: drawer a ancho completo.

## No incluye (fuera de alcance)

Reporte PDF, IA, voz, offline, editor de framework, ISO 9001:2026. El detalle
completo del hallazgo (descripción/evidencia/relaciones/historial/seguimiento) y la
gestión 8D viven en el módulo de hallazgos y CAPA; el workspace enlaza, no duplica.

## Pruebas

- `tests/audit-workspace-shared.test.ts` (unit): helpers puros (tono, glifo, fecha,
  segmentos).
- `tests/db/audit-workspace.test.ts` (db): navegación por secciones desde snapshots,
  progreso≠cumplimiento, guía histórica no vacía, nota sectorial preservada,
  hallazgos/evidencia/última evaluación compuestos y **aislamiento por organización**.

> Nota: el entorno de pruebas es `node` (sin jsdom/RTL). Las pruebas de render de
> componentes requerirían añadir dependencias (jsdom + Testing Library), lo que se
> difiere para no ampliar dependencias; el comportamiento queda cubierto por el
> loader + helpers + typecheck + build + smoke de navegador.

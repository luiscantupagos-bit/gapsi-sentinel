# AUDIT-006 — Endurecimiento del ciclo de vida e integración Hallazgo ↔ CAPA

Convierte la relación **Hallazgo → CAPA** en una integración **sólida, reutilizable
por CUALQUIER Framework Package** y segura bajo concurrencia. Principio rector:

> **La auditoría detecta y documenta. CAPA gestiona la acción correctiva.**

**No** se creó un segundo CAPA, ni un 8D, ni un flujo específico de ISO 9001, ni
clasificación automática por IA. Se reutilizan las primitivas existentes
(`createCapaWithTx`, `nextFolio`, `withOrgContext`, la máquina de estados de
hallazgo, el motor CAPA). **0 migraciones / 0 cambios de schema / 0 dependencias.**

## Taxonomía y política (módulo PURO `src/features/audits/finding-state.ts`)

Clasificaciones existentes (etiquetas en español, sin mezclar clasificación,
severidad y estado): `major_nc`, `minor_nc`, `observation`, `improvement`,
`strength`, `insufficient_evidence`.

**Política de elegibilidad para CAPA** (universal, NO codifica ninguna norma):

| Clasificación                       | `capaEligibility` | Significado                                        |
| ----------------------------------- | ----------------- | -------------------------------------------------- |
| `major_nc`, `minor_nc`              | `required`        | No conformidad: exige acción correctiva.           |
| `observation`, `improvement`        | `optional`        | Admite CAPA si el equipo lo decide; no automática. |
| `strength`, `insufficient_evidence` | `not_applicable`  | No convertible a CAPA.                             |

- `capaEligibility(classification)` y `CAPA_ELIGIBILITY_LABEL` son puros y están
  cubiertos por pruebas unitarias (`tests/finding-state.test.ts`).
- `FindingNotCapaEligibleError` se lanza al intentar convertir una clasificación
  `not_applicable`.

## Integridad del hallazgo (`createFinding`, §4/§6)

- El `snapshotId` (requisito asociado) **debe pertenecer a la auditoría indicada
  y a la organización**: se valida con `auditRequirementSnapshot.findFirst({ id,
auditId, organizationId })`. Esto bloquea hallazgos contra requisitos **de otra
  auditoría** (cruce) y contra snapshots **de otra organización** (cruce de
  inquilino, además de RLS).
- Se admite un hallazgo **sin requisito** (preliminar/transversal): el `snapshotId`
  es opcional.

## Conversión idempotente y atómica (`convertFindingToCapa`, §12/§12.1/§13/§28)

Garantías:

1. **Idempotente**: si el hallazgo ya tiene `capaId`, devuelve esa misma CAPA.
2. **Elegibilidad**: `not_applicable` → `FindingNotCapaEligibleError` (no se crea CAPA).
3. **Atómica y sin duplicados bajo concurrencia**: la CAPA se crea **dentro de la
   misma transacción** (`createCapaWithTx`) que **reclama** el hallazgo con un
   `updateMany({ where: { id, organizationId, capaId: null }, data: { capaId, … } })`.
   - El contador de folio (`INSERT … ON CONFLICT DO UPDATE … RETURNING`) toma un
     **lock de fila** sobre el contador `(organization_id, year)`, serializando a
     las transacciones rivales.
   - La transacción que **pierde la carrera** reclama **0 filas** →
     `FindingConversionConflictError` → **rollback**, que deshace también la CAPA
     recién creada (**nunca queda CAPA huérfana**). Al reintentar se devuelve la
     CAPA ganadora.
   - No se inventó ningún lock explícito: se usa la transacción + el contador
     existentes (§28).
4. **Bidireccional**: `AuditFinding.capaId` ↔ `Capa.findingId` quedan consistentes
   (la CAPA se crea con `findingId`; el hallazgo se actualiza con `capaId`). Se
   crea además la relación `AuditFindingRelation` (`capa`) y un `AuditFollowUp`.
5. **Descripción robusta**: la CAPA exige descripción; si el hallazgo no la tiene,
   se compone con la evidencia objetiva y, en último término, con el título.

`createCapa` se refactorizó en dos piezas sin cambiar su comportamiento público:
`assertCapaCreator` (rol) + `createCapaWithTx(tx, …)` (núcleo transaccional
reutilizable). `createCapa` = rol + `withOrgContext(createCapaWithTx)`.

## Enlace manual endurecido (`linkFindingCapa`, §10/§13)

- Re-ligar el mismo par es **idempotente**.
- Un hallazgo ya ligado a **otra** CAPA → error (no se reemplaza en silencio).
- Una CAPA ya ligada a **otro** hallazgo → error (consistencia 1:1).
- Establece el back-link `Capa.findingId` cuando está vacío.

## Detector de inconsistencias (`checkFindingCapaIntegrity`, §13) — SOLO LECTURA

Nunca repara en silencio ni crea duplicados; devuelve las discrepancias para que
un operador decida:

- `finding_without_capa`: el hallazgo apunta a una CAPA inexistente.
- `capa_backlink_mismatch`: la CAPA del hallazgo referencia OTRO hallazgo.
- `capa_without_finding_backlink`: la CAPA del hallazgo no referencia ninguno.
- `orphan_capa_backlink`: una CAPA referencia un hallazgo que no la referencia.

## Workspace — resumen, alertas y navegación (§8/§16/§17/§22/§23/§24)

`getAuditWorkspace` (loader compuesto, sin N+1) añade:

- `WorkspaceFinding` enriquecido: `description`, `objectiveEvidence`, `createdAt`,
  `capaEligibility`.
- `findingSummary`: `total`, `open`, `withCapa`, `ncWithoutCapa`, `byClassification`.
- `attention` (alertas de consistencia derivadas de **datos reales**, nunca
  inventadas):
  - `nc_without_finding`: requisito «No cumple» sin hallazgo registrado.
  - `nc_without_capa`: no conformidad (abierta) sin CAPA.
  - `finding_without_evidence`: hallazgo sin evidencia objetiva.
  - `open_finding_on_closed_audit`: hallazgo abierto con la auditoría cerrada.

UI (componentes universales, sin nombres de norma):

- **Pestaña Hallazgos** (`AuditFindingsView`): KPIs (total/abiertos/con CAPA/NC sin
  CAPA), lista de alertas de consistencia y filtros por **clasificación / estado /
  CAPA** (más la búsqueda por texto del orquestador). Badge «Sin CAPA» en filas de
  NC sin CAPA.
- **Cajón de hallazgo** (`AuditFindingDrawer`): datos reales (clasificación,
  severidad, estado, requisito, fecha, descripción, evidencia objetiva), aviso si
  falta evidencia, y **compuerta de conversión por elegibilidad** (oculta el botón
  «Convertir en CAPA» para `not_applicable`; avisa si es NC sin CAPA). Enlaza al
  detalle del hallazgo y a la CAPA sin duplicar el 8D. Accesible (role=dialog,
  foco atrapado, Escape, retorno de foco).
- **Tarjeta de requisito** (`AuditRequirementCard`): alerta «Requisito no conforme
  sin hallazgo registrado» cuando el resultado es `no_conforme` y no hay hallazgos.
- **Detalle de CAPA** (`/dashboard/capa/[capaId]`): enlace inverso «Hallazgo de
  origen HAL-AAAA-####» cuando el back-link está establecido (`getCapaDetail`
  expone `originFinding`).

## Errores expuestos limpiamente

`toState` (server actions de auditoría) mapea `FindingNotCapaEligibleError` y
`FindingConversionConflictError` a mensajes de usuario (no se exponen errores
internos, cf. AGENTS.md §5).

## Compleción de auditoría ≠ cierre de hallazgo/CAPA (§18/§19/§20)

- La compleción de la auditoría se rige por la regla **existente** (`completeAudit`
  con readiness); AUDIT-006 **no** la cambia. No se asume «no se puede cerrar con NC
  abiertas»: la auditoría puede completarse y la **gestión de la acción correctiva
  continúa en el módulo CAPA**. Las alertas del workspace hacen visible el estado
  (p. ej. `open_finding_on_closed_audit`) sin bloquear.
- El **cierre del hallazgo** (`effective`/`closed` en su propia máquina de estados)
  es independiente de la **eficacia de la CAPA** (ciclo del módulo CAPA).

## Pruebas

- `tests/finding-state.test.ts` (unit, puras): elegibilidad, seguimiento, apertura,
  transiciones válidas/ inválidas.
- `tests/db/audit-findings-capa.test.ts` (DB): cruce entre auditorías rechazado;
  hallazgo con/ sin requisito; elegibilidad (strength/insufficient bloqueadas;
  observation/NC permitidas); **idempotencia bajo concurrencia** (dos conversiones
  simultáneas → 1 CAPA); enlace manual 1:1; detector de integridad (limpio y con
  back-link roto, sin reparar); aislamiento por organización; resumen y alertas del
  workspace.

## Límites (NO incluido)

Sin IA, sin PDF, sin ISO 22000/FSSC, sin TransitionMapping, sin modo offline, sin
nuevos modelos/estados/enums. Prefiere 0 migraciones (cumplido).

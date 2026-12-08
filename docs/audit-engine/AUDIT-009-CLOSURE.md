# AUDIT-009 — Cierre del Audit Engine y guía de extensión

Documento de cierre formal de la etapa **AUDIT ENGINE + FRAMEWORK PACKAGES**
(AUDIT-001 … AUDIT-008). No agrega funcionalidad: audita de extremo a extremo,
endurece inconsistencias reales encontradas, consolida pruebas y deja una
**baseline estable**. **0 migraciones / 0 cambios de esquema Prisma / 0 deps.**

## 1. Arquitectura final (flujo canónico)

```
AssessmentFramework
  └─ TemplateVersion (draft → published/archived · INMUTABLE al publicar)
       ├─ TemplateSection / TemplateRequirement / TemplateQuestion / TemplateAnswerOption
       └─ (metadata AUDIT-002: versionLabel, effectiveDate, scoringConfig, sourceMetadata)
FRAMEWORK PACKAGE (catálogo puro, import transaccional, hash sha256 determinista)
  → importFrameworkPackage(scope: master | organization)
AUDIT (ligada a UNA templateVersion EXACTA)
  → generateChecklist: congela AuditRequirementSnapshot (inmutable) + AuditChecklistItem
  → setChecklistResult (evaluación; NA nunca silencioso)
  → AuditEvidence (document/record/interview/file/externalRef · capturedBy)
  → AuditFinding (folio HAL-AAAA-#### atómico) → Capa (audit_nc, bidireccional)
  → getAuditScore (progreso ≠ cumplimiento; no_score → solo progreso)
  → completeAudit (readiness: preparada + 0 pendientes)
  → informe formal (PaginatedDocument, snapshots + versión exacta)
TRANSITION MAPPING (AUDIT-008): compareFrameworkVersions — diff puro, solo lectura
```

### Una sola fuente de verdad

- **Scoring**: `computeAuditScore` ← `computeExecutionScore` ← `getAuditScore` ←
  `getAuditExecutionSummary` ← `getAuditWorkspace`; el informe y `completeAudit`
  leen de ahí. No hay recomputo paralelo de cumplimiento.
- **Máquina de estados**: `src/features/audits/audit-state.ts` (única).
- **Taxonomía de transición**: `transitions.ts` (reutilizada por version-comparison).

## 2. Integridad verificada

- **Versión exacta**: la auditoría se liga a `templateVersionId` elegido
  explícitamente; no hay resolución accidental a «latest» en ejecución, scoring
  ni informe (los dos `orderBy versionNumber desc` son selectores de lista).
- **Snapshots**: inmutables a nivel de aplicación; no-borrables por trigger. El
  checklist no se regenera tras iniciar ejecución.
- **Histórico**: comparar versiones (AUDIT-008) NO muta auditorías ni
  diagnósticos (pruebas explícitas). Publicar una versión nueva no altera un
  informe histórico (lee de snapshots + versión ligada).
- **Preparación**: guardas `empty/partial/inconsistent/cross_version` sin relajar;
  score y compleción rechazan preparación parcial.
- **Finding↔CAPA**: conversión idempotente, transaccional y segura ante
  concurrencia (lock de folio); `checkFindingCapaIntegrity` sólo lectura.
- **Tenancy**: toda lectura/escritura filtra `organizationId`; master legible por
  cualquier org; acceso cruzado → 404. El contenido publicado es inmutable por
  trigger.

## 3. Correcciones de AUDIT-009 (sin esquema)

1. **Autor de evidencia** — `AuditEvidence.capturedBy` ya se persistía pero el
   informe lo descartaba (`addedBy: null`). Ahora el informe resuelve el nombre
   en bloque (junto a responsables de CAPA, sin consulta extra). Cierra el
   supuesto gap «AUDIT-EVIDENCE-CREATED-BY»: la columna existe y se usa.
2. **Universalidad** — `AuditGuidancePanel` mostraba «no forma parte del
   requisito ISO 9001» para la nota sectorial de **cualquier** marco. Ahora la
   etiqueta es agnóstica del marco.
3. **Coherencia del informe** — el resumen ejecutivo tomaba `pending` del conteo
   crudo `no_evaluado` mezclado con `evaluated/notApplicable` del motor; con
   estados `verificacion_campo`/`evidencia_insuficiente` los totales no cuadraban.
   Ahora `pending` proviene del mismo motor: evaluados + pendientes + NA == total.
4. **Readiness consistente de compleción** — `transitionAudit(…, 'completed')`
   directo saltaba el readiness que `completeAudit` aplica. Ahora exige la MISMA
   preparación (no vacía + 0 requisitos sin evaluar) en ambos caminos. No es una
   regla nueva: refuerza la existente (la UI completa sólo vía `completeAudit`).

## 4. Contrato de editabilidad post-compleción (§11, documentado — NO modificado)

`isTerminalAudit` = `closed | cancelled`. Por diseño vigente, `completed` **no**
es terminal (la auditoría avanza `completed → follow_up → closed`). Estado actual:

| Mutación                                                                      | `completed`                           | `closed`/`cancelled`              |
| ----------------------------------------------------------------------------- | ------------------------------------- | --------------------------------- |
| `setChecklistResult`, `updateAudit`                                           | editable                              | **bloqueado** (`isTerminalAudit`) |
| `generateChecklist`                                                           | bloqueado (`isExecutionStarted`)      | bloqueado                         |
| `addEvidence`/`addInterview`/`uploadAuditFile`/`addTeamMember`/`addScopeItem` | editable                              | editable (sin guarda de estado)   |
| `createFinding`/`updateFinding`/CAPA                                          | según estado del propio hallazgo/CAPA | ídem (no del audit)               |

Esto se deja **tal cual** (cambiarlo sería una regla de negocio nueva, fuera del
alcance de un cierre). Ver follow-up `AUDIT-COMPLETION-POLICY`.

## 5. DATA-GAPs / follow-ups posteriores al cierre (reales)

- **AUDIT-COMPLETION-POLICY** — definir si `completed` debe congelar checklist /
  evidencia / hallazgos (hoy editable hasta `closed`); el score se recomputa en
  cada lectura, por lo que un cambio tras `completed` altera el cumplimiento
  «final». Requiere regla de negocio aprobada (posible columna de bloqueo o
  política configurable → evaluar esquema entonces).
- **AUDIT-WORKSPACE-CONCURRENCY** — no hay locking optimista; `linkFindingCapa`
  (enlace manual) no está guardado como la conversión (`updateMany WHERE capaId
IS NULL`), por lo que dos enlaces manuales concurrentes podrían dejar un
  back-link inconsistente (lo detecta `checkFindingCapaIntegrity`, no lo previene).
- **AUDIT-FINDINGS-CAPA-REPAIR-UI** — existe el detector de inconsistencias; falta
  UX humana de reparación (no construir panel grande aquí).
- **AUDIT-CATALOG-RLS-WITH-CHECK** — la política RLS de catálogo admite
  `organization_id IS NULL` en `WITH CHECK`; la protección de escritura del
  catálogo master descansa en la capa de aplicación (separación de scope en el
  importer). Endurecerla es una migración de política RLS (no de esquema Prisma).
- **AUDIT-REQUIREMENT-PROCESS-LINK** — no hay vínculo estructurado requisito↔proceso.
- **AUDIT-SNAPSHOT-UPDATE-TRIGGER** — los snapshots son no-borrables por trigger
  pero no hay `BEFORE UPDATE` que bloquee cambios de contenido (hoy ningún código
  los actualiza; es defensa en profundidad, requeriría migración).

No se incluye `HACCP-LANDING-AGGREGATE-PERF` (pertenece al dominio HACCP).

## 6. Guía de extensión — agregar un nuevo Framework (p. ej. ISO 22000)

El Audit Engine es universal: **no se modifica** para sumar un marco. Pasos:

1. **Package** — crear `src/framework-packages/<norma>/` con sus secciones y
   requisitos como DATO (texto normativo parafraseado por copyright; guía
   práctica conservada). Ver `framework-package-contract.md`.
2. **Validar** — el importer valida estructura y calcula el hash sha256
   determinista (idempotencia/conflicto).
3. **Importar master** — `importFrameworkPackage(pkg, { scope: 'master', … })`
   (seed idempotente), o `scope: 'organization'` para catálogo privado.
4. **Scoring config** — declarar `scoringConfig` en la metadata de versión
   (estados puntuables/excluidos/pendientes); omitirlo → `no_score` (solo
   progreso, sin cumplimiento fabricado).
5. **Guía** — `guidance` por requisito (preguntas de apoyo, nota sectorial) —
   agnóstica del marco en la UI.
6. **Tests** — un test de import (conteos/secciones) y, si aplica, uno de
   ejecución E2E como `framework-iso9001-execution.test.ts`.
7. **Workspace / informe / transición** — se reutilizan **automáticamente**: el
   workspace renderiza cualquier `TemplateVersion`, el informe lee de snapshots y
   `compareFrameworkVersions` compara dos versiones del mismo marco.

## 7. Pruebas de cierre

- `tests/audit-engine-hardening.test.ts` (puro): contratos de editabilidad
  post-compleción, máquina de estados, scoring una-fuente (no_score / NA),
  cobertura simétrica y determinismo de la comparación.
- `tests/db/audit-engine-e2e.test.ts` (BD): pipeline completo import→…→informe→
  transición; readiness de `transitionAudit→completed`; solo-lectura al cerrar;
  convert idempotente; autor de evidencia en el informe; 404 cross-tenant.

## 8. Condición de cierre

**AUDIT ENGINE = CLOSED / BASELINE ESTABLE**: sin bug crítico, sin fuga
cross-tenant, sin mutación histórica, sin CAPA duplicada, sin preparación parcial
aceptada, scoring consistente, informe estable y reproducible, transición segura,
workspace universal y usable, gates verdes. Los gaps listados son follow-ups de
política/UX/defensa en profundidad, no defectos que bloqueen la baseline.

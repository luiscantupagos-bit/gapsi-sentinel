# AUDIT-003 — Universal Audit Execution Engine

Convierte en flujo real lo definido en AUDIT-001 (contratos/scoring) y AUDIT-002
(persistencia de catálogo + `scoringConfig`). **Reutiliza** la infraestructura
existente de ejecución (`Audit` → `AuditRequirementSnapshot` → `AuditChecklistItem`
→ `AuditEvidence` → `AuditFinding` → `Capa`); **no** crea modelos, scoring, CAPA ni
framework paralelos. **0 migraciones / 0 cambios de schema.**

```
TemplateVersion (EXACTA) → Audit → AuditRequirementSnapshot → AuditChecklistItem
                                                                     ↓
                                              AuditEvidence · AuditFinding → Capa
```

## Creación y binding de versión exacta

- `createAudit(orgId, actor, input)` / `generateChecklist(orgId, actor, auditId, {templateVersionId})`
  ligan la auditoría a un `templateVersionId` **exacto**. **Nunca** se resuelve
  "última versión" (no hay ordering/latest en la ejecución).
- `normVersionLabel` snapshotea `framework.code + versionLabel` (o `vN` si no hay
  etiqueta) para presentación histórica; la fuente autoritativa es
  `templateVersionId` + los snapshots.
- **Estados permitidos**: `generateChecklist` sólo acepta versiones `published`
  (filtro `status:'published'`). Draft y archived se rechazan para auditoría nueva.

## Preparación (snapshots) e idempotencia

- `generateChecklist` copia cada requisito a `AuditRequirementSnapshot` (code, title,
  requirementText/summary, isCritical, questions, section, sequence) y crea un
  `AuditChecklistItem` (`no_evaluado`). El snapshot basta para que una auditoría
  histórica no cambie aunque el catálogo evolucione.
- **Idempotente (§2.2):** los snapshots y checklist items **no pueden borrarse**
  (triggers `fn_block_delete`: `trg_ars_nodel`, `trg_aci_nodel`). Por eso preparar
  dos veces con la MISMA versión es un **no-op** que devuelve el conteo existente;
  preparar con OTRA versión se **rechaza** (no se mezclan ni se sobreescribe
  contenido sellado).

## Evaluación y estados de resultado

- `setChecklistResult(...)` fija `result` ∈ `{conforme, parcial, no_conforme,
no_aplica, no_evaluado, evidencia_insuficiente, verificacion_campo}` (CHECK en BD)
  y registra el cambio en `AuditRequirementHistory` (append-only). Reutiliza los
  campos existentes (expectedEvidence, foundEvidence, comment, fieldVerification,
  privateNotes, updatedBy/updatedAt).

## No aplica (§4)

- Al fijar `no_aplica` se aplica `DEFAULT_NOT_APPLICABLE_POLICY`
  (`requireJustification: true`, `requiredFields: ['reason']`) vía el contrato puro
  `validateNotApplicable`. **Nunca un NA silencioso.**
- Mapeo a campos existentes (0 migraciones): `reason` → `comment`; `decidedBy` →
  actor (`updatedBy`); `date` → `updatedAt`. `basis` es opcional (sólo si una
  política futura lo exige — no requerido por la política por defecto).

## Scoring (§5)

- `getAuditScore(orgId, auditId)` (en `src/server/audit-scoring.ts`) conecta
  `TemplateVersion.scoringConfig` (leída con `readScoringConfig`, AUDIT-002) con el
  motor puro `computeAuditScore` (AUDIT-001) mediante el puente
  `computeExecutionScore` (`src/features/audit-engine/execution.ts`).
- Los códigos de resultado del checklist **son** los estados de scoring (mapeo
  identidad). Peso por requisito = 1 (uniforme; los snapshots no modelan peso).
- **Progreso ≠ cumplimiento**: `progressPct` = evaluados/total; `compliancePct` =
  Σ(peso·fracción)/Σpeso sobre la base puntuable. `no_aplica` se excluye del
  denominador; pendientes se excluyen del cumplimiento.
- Resultados **global y por sección**; críticos incumplidos y banda de riesgo según
  `scoringConfig`.
- **`no_score`** (sin config): sólo progreso; `compliancePct = null` (no se inventa
  cumplimiento, nunca se asume ISO). Un estado no declarado en una config con
  cumplimiento lanza `ScoringConfigError` (falla ruidosa).

## Evidencia (§7)

- `addEvidence(...)` reutiliza `AuditEvidence` (document/record/interview/observation/
  photo/measurement/system/sample/other) y enlaces a `documentId`,
  `documentVersionId`, `checklistItemId`, `snapshotId`, `externalRef`. No copia
  archivos ni crea storage paralelo.

## Hallazgos (§8–9)

- **Evaluación ≠ hallazgo**: `no_conforme` NO crea hallazgo automático. `createFinding`
  es acción explícita; una evaluación puede producir 0, 1 o varios hallazgos.
- Folio `HAL-AAAA-####`; clasificación/severidad de la taxonomía existente
  (`major_nc|minor_nc|observation|improvement|strength|insufficient_evidence`).

## CAPA (§10)

- `convertFindingToCapa(...)` reutiliza el CAPA existente: `sourceType='audit_nc'`,
  **relación bidireccional** (`AuditFinding.capaId` + `Capa.findingId`) +
  `AuditFindingRelation(capa)` + `AuditFollowUp`.
- **Idempotente (§10.1):** si el hallazgo ya tiene CAPA, devuelve la existente (no
  crea una segunda). `findingRequiresCapa` (contrato) distingue qué clasificaciones
  exigen CAPA; la creación sigue siendo explícita.

## Máquina de estados y compleción (§11–12)

- Reutiliza `audit-state.ts` (draft→planned→ready→in_progress→report_drafting→
  under_review→completed→follow_up→closed; +cancelled). Guards existentes
  (alcance/criterios/líder para ejecutar; justificación para cerrar/cancelar).
- `completeAudit(orgId, actor, auditId, {conclusion?})`: valida **readiness**
  (preparada + sin requisitos `no_evaluado`), calcula el **resumen final** estable
  (`getAuditScore`), transiciona a `completed` (reutilizando la máquina de estados)
  y registra `audit.completed` en el historial. **No** destruye snapshots ni altera
  la versión de framework.

## Resumen de ejecución (§13)

- `getAuditExecutionSummary(...)`: identidad, framework + `versionLabel`, alcance,
  progreso/cumplimiento, resultados por sección, resumen de hallazgos, CAPA abiertas,
  conteo de evidencia y pendientes. Lectura pura (no muta).

## Tenencia (§17–18)

- Toda lectura/escritura filtra por `organizationId` (coherente con RLS). Una
  organización no puede puntuar una auditoría ajena (`AuditScoreNotFoundError`).
- **Master**: una auditoría de organización **puede ejecutar** una `TemplateVersion`
  master publicada directamente (`generateChecklist` admite `scope:'master'`); no se
  exige copiarla a la organización primero. Decisión documentada aquí.

## Diagnóstico vs auditoría (§19)

- `Diagnostic` y `Audit` siguen siendo ejecuciones **separadas** (tablas propias);
  comparten `TemplateVersion`/scoring pero no se fusionan.

## Invariantes

- Versión exacta inmutable; snapshots inmutables (no-delete); progreso ≠ cumplimiento;
  evaluación ≠ hallazgo; CAPA sin duplicar; historial append-only; aislamiento por
  organización; cálculo determinista y cubierto por pruebas.

## Fuera de alcance (confirmado)

Sin workspace/UI final (AUDIT-005), sin ISO 9001 completo (AUDIT-004 usa fixture),
sin persistir `TransitionMapping` (AUDIT-008), sin IA/PDF/offline/marketplace.

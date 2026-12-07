# AUDIT-001 — Auditoría de dominio y matriz de reutilización

Resultado de auditar `prisma/schema.prisma` (3710 líneas, ~135 modelos) y
`src/server/*` / `src/features/*` **antes** de escribir código. Conclusión: la
mayor parte de la fundación del Audit Engine **ya existe**; AUDIT-001 añade
contratos y un motor de scoring que faltaba, sin duplicar modelos.

## Matriz de reutilización

| Concepto deseado                                                    | Modelo / servicio actual                                                                                                                                                       | Decisión                                           |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| **Framework** (familia normativa)                                   | `AssessmentFramework` (`scope` master\|organization, `code`, `name`, `description`)                                                                                            | **REUSE**                                          |
| **FrameworkVersion** (edición)                                      | `TemplateVersion` (`versionNumber`, `status` draft\|published\|archived, `contentHash`, `publishedAt`, `sourceMasterVersionId`)                                                | **REUSE**                                          |
| **Section**                                                         | `TemplateSection` (`code`, `title`, `position`, `weight`)                                                                                                                      | **REUSE**                                          |
| **Requirement**                                                     | `TemplateRequirement` (`code`, `title`, `description`, `isCritical`, `position`)                                                                                               | **REUSE + EXTEND** (faltan campos ricos — ver gap) |
| **Question / Option**                                               | `TemplateQuestion` (`questionType`, `weight`, `isCritical`, `allowsNotApplicable`, `isScored`), `TemplateAnswerOption` (`scoreFraction`)                                       | **REUSE**                                          |
| **Audit** (ejecución)                                               | `Audit` (`frameworkId`, `templateVersionId`, `normVersionLabel`, `status` 10 estados, `objective`, `scope`, `criteria`, `leadAuditorUserId`, fechas, `programId`, `projectId`) | **REUSE**                                          |
| **Audit scope**                                                     | `AuditScopeItem` (`kind` site\|process\|framework), `AuditAgendaItem`, `AuditTeamMember`                                                                                       | **REUSE**                                          |
| **Requirement snapshot (inmutable)**                                | `AuditRequirementSnapshot` (copia inmutable: código/título/texto/criticidad + `questions`/`config` JSON)                                                                       | **REUSE**                                          |
| **Requirement evaluation**                                          | `AuditChecklistItem` (`result` 7 estados, `expectedEvidence`, `foundEvidence`, `comment`, `fieldVerificationRequired`, `privateNotes`)                                         | **REUSE**                                          |
| **Evidence**                                                        | `AuditEvidence` (`evidenceType` 9 tipos; enlaza `documentId`/`documentVersionId`/`interviewId`/`fileId`/`externalRef`) + `StoredFile`/`FileRelation`                           | **REUSE**                                          |
| **Finding**                                                         | `AuditFinding` (`classification` 6 tipos, `severity`, `status`, `capaId`) · `AuditFindingRelation` · `AuditFollowUp`                                                           | **REUSE**                                          |
| **CAPA**                                                            | `Capa` (`sourceType` incluye `audit_nc`, `findingId`), ciclo completo (`CapaImmediateAction`, `CapaRootCauseAnalysis`, `CapaWhyStep`, `CapaAction`, `CapaEffectivenessReview`) | **REUSE** (no crear CAPA paralelo)                 |
| **Metodologías de causa** (5 porqués, Ishikawa 6M, 8D, Pareto, FTA) | `QualityAnalysis` + `CapaRootCauseAnalysis`/`CapaWhyStep`, `IshikawaCategory`, `CauseTreeNode/Edge`, `ParetoItem`, `FtaNode`, `FmeaRow`                                        | **REUSE**                                          |
| **Audit state machine**                                             | `src/features/audits/audit-state.ts` (puro, con guardas)                                                                                                                       | **REUSE**                                          |
| **Checklist progress**                                              | `src/features/audits/checklist.ts` (`summarizeChecklist`, progreso)                                                                                                            | **REUSE**                                          |
| **Scoring / compliance (camino auditoría)**                         | — (sólo progreso; **no hay motor de cumplimiento**)                                                                                                                            | **NEW** → `audit-engine/scoring.ts`                |
| **Framework Package (contrato importable)**                         | — (no existe un contrato de import validado)                                                                                                                                   | **NEW** → `audit-engine/framework-package.ts`      |
| **Transition mapping**                                              | —                                                                                                                                                                              | **NEW** → `audit-engine/transitions.ts`            |
| **AuditLog**                                                        | `AuditLog` + `AuditStatusHistory` + `AuditRequirementHistory` (append-only)                                                                                                    | **REUSE**                                          |
| **Folios humanos**                                                  | `AuditFolioCounter`, `AuditFindingFolioCounter`, `CapaFolioCounter`, …                                                                                                         | **REUSE**                                          |
| **Multi-tenancy / RLS**                                             | `organization_id` en todos los modelos + `withOrgContext` (RLS) + uniques `[id, organizationId]`                                                                               | **REUSE** (no debilitar)                           |

## Hallazgos clave

- **Binding de versión exacta + snapshot** ya implementados: `Audit.templateVersionId`
  (FK exacta) y `AuditRequirementSnapshot` (copia inmutable). La integridad histórica
  **no** depende de resolver "la última versión".
- **Finding ≠ Evaluation** ya respetado: `AuditChecklistItem` (evaluación) y
  `AuditFinding` (hallazgo) son entidades distintas; un requisito puede generar varios
  hallazgos y el hallazgo enlaza a CAPA por `capaId`.
- **Gap real**: el camino de auditoría calcula **progreso** (`summarizeChecklist`) pero
  **no cumplimiento** (no hay mapeo estado→fracción ni % de cumplimiento). Lo cubre el
  nuevo motor configurable `audit-engine/scoring.ts`.

## AUDIT-SCHEMA-GAP (propuesta — NO ejecutar sin aprobación)

AUDIT-001 **no** requiere schema: los contratos y el motor son puros y los adapters
operan sobre los modelos existentes. El siguiente gap es **opcional** y se propone
para **AUDIT-002**:

### Gap 1 — Guía rica por requisito en el catálogo

- **Modelo actual**: `TemplateRequirement` sólo tiene `code`, `title`, `description`,
  `isCritical`, `position`. Los campos ricos del contrato (`auditGuidance`,
  `expectedEvidence`, `commonGaps`, `possibleNonconformities`, `auditQuestions`,
  `relatedProcesses`, `indicators`, `sectorNotes`, `applicabilityRule`) **no** se
  persisten en el catálogo (sí pueden snapshotearse en `AuditRequirementSnapshot.config`).
- **Limitación**: un Framework Package con guía rica se importaría con pérdida en el
  catálogo (la guía sólo viviría a nivel de auditoría vía snapshot).
- **Propuesta**: columna aditiva `guidance Json?` en `template_requirements`
  (ADD COLUMN IF NOT EXISTS, nullable, sin backfill). **0** DROP TABLE / **0** DROP
  COLUMN. Backward-compatible (columna opcional). RLS sin cambios (hereda de la tabla).
  Riesgo de migración: **bajo** (aditiva).

### Gap 2 — Configuración de scoring persistida por versión

- **Modelo actual**: el scoring vive implícito (`TemplateAnswerOption.scoreFraction` para
  diagnósticos; nada para el checklist de auditoría).
- **Propuesta**: columna aditiva `scoring_config Json?` en `template_versions` para
  guardar la `ScoringConfig` del package. Aditiva, nullable, sin backfill. Riesgo: **bajo**.

> Ambos gaps son **aditivos y reversibles**. No se ejecuta ninguna migración en
> AUDIT-001. Requieren aprobación explícita (AUDIT-002).

# Framework Package — contrato (AUDIT-001)

Un **Framework Package** es el contenido importable y versionado de un marco
normativo. Define `src/features/audit-engine/framework-package.ts`. Es **catálogo**,
no una auditoría.

## Forma

```ts
FrameworkPackage {
  framework:  { code, name, publisher?, category?, description? }
  version:    { versionLabel, edition?, effectiveDate?(YYYY-MM-DD),
                status: 'draft'|'published'|'archived', sourceReference? }
  scoring:    ScoringConfig                 // ver scoring.ts
  sections:   SectionDefinition[]           // ≥ 1
  requirements: RequirementDefinition[]     // ≥ 1
  questions?: QuestionDefinition[]
  transitionMappings?: TransitionMapping[]
}
```

### RequirementDefinition (requisito rico)

Obligatorios: `logicalId`, `sectionLogicalId`, `code`, `title`, `position`.
Opcionales (no todos los marcos los usan): `summary`, `requirementText`,
`documentedInformation`, `auditGuidance`, `expectedEvidence`, `documents[]`,
`records[]`, `interviews[]`, `observations[]`, `indicators[]`, `acceptableEvidence[]`,
`commonGaps[]`, `possibleNonconformities[]`, `suggestedEvidence[]`, `auditQuestions[]`,
`relatedProcesses[]`, `sectorNotes`, `critical`, `applicabilityRule`.

### QuestionDefinition / OptionDefinition

`questionType ∈ { yes_no, single_choice, text }`. `single_choice` exige ≥ 1 opción;
cada `OptionDefinition.scoreFraction ∈ [0,1]`.

## Validación

- `validateFrameworkPackage(input): string[]` — lista de problemas (vacía = válido); no lanza.
- `isValidFrameworkPackage(input): boolean`.
- `parseFrameworkPackage(input): FrameworkPackage` — devuelve el package tipado o lanza
  `FrameworkPackageError` con `issues`.
- `sortPackageContent(pkg)` — ordena por `position` sin mutar.

### Campos requeridos

`framework.code`, `framework.name`, `version.versionLabel`, `version.status` (enum),
`scoring` válido, ≥ 1 sección (con `logicalId`/`code`/`title`/`position`), ≥ 1 requisito
(con `logicalId`/`code`/`title`/`position`/`sectionLogicalId`).

### Casos de rechazo (cubiertos por tests)

- Package que no es objeto, o sin `framework` / `version`.
- `version.status` fuera del enum; `effectiveDate` con formato ≠ `YYYY-MM-DD`.
- `scoring` inválido (método desconocido, fracción fuera de [0,1], `pass_fail` sin umbral).
- **`logicalId` de requisito duplicado** y **`code` duplicado**.
- `sectionLogicalId` de un requisito que **no existe** entre las secciones.
- `requirementLogicalId` de una pregunta que **no existe**.
- `single_choice` sin opciones; `scoreFraction` de opción fuera de [0,1].
- 0 secciones o 0 requisitos.
- `transitionMappings` inválidos (ver `transitions.ts`).

## Scoring (resumen)

`ScoringConfig { method, statuses, passThreshold?, riskBands?, criticalRaisesRiskBelow? }`.

- `method ∈ { weighted_status, pass_fail, points, percentage, no_score }`.
- `statuses`: estado → `{ kind: 'scored', fraction }` | `{ kind: 'excluded' }` (No aplica) |
  `{ kind: 'pending' }` (No evaluado).
- `computeAuditScore(items, config)` devuelve **progreso** (`progressPct`) y
  **cumplimiento** (`compliancePct`) **separados**. No aplica se excluye del denominador;
  pendiente queda fuera del cumplimiento. Un crítico incumplido eleva el riesgo a `high`.
- La regla concreta "conforme=1 · parcial=0.5 · no conforme=0" vive como **fixture**
  (`ISO_LIKE_CHECKLIST_SCORING`), no como regla global.

## Integración CAPA

Un hallazgo (`AuditFinding`) se conecta al CAPA **existente**: `Capa.sourceType = audit_nc`,
`Capa.findingId`, `AuditFinding.capaId`, `AuditFindingRelation.relationType = capa`.
`findingRequiresCapa(classification)` → true para `major_nc`/`minor_nc`.

## Copyright / fuente

El package almacena contenido **autorizado / parafraseado / licenciado**. No se asume
derecho a almacenar el texto oficial completo de normas ISO. El fixture de muestra usa
paráfrasis técnica breve (`SAMPLE_ISO9001_LIKE_PACKAGE`).

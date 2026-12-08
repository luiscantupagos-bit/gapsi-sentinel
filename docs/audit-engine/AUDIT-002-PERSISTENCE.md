# AUDIT-002 — Persistence / Schema Alignment

Alinea la persistencia del catálogo con el contrato del Audit Engine (AUDIT-001):
metadata versionada de frameworks, guía rica por requisito, y un **importer
transaccional** de Framework Packages. Reutiliza el catálogo existente; **no**
crea tablas ni un segundo motor.

## Schema (aditivo)

Migración `20261004000000_audit_engine_framework_metadata` — **sólo `ADD COLUMN` +
un índice único**. 0 DROP TABLE · 0 DROP COLUMN · 0 RENAME · 0 backfill.

| Tabla                   | Columna          | Tipo                 | `@map`            | Nota                                                                    |
| ----------------------- | ---------------- | -------------------- | ----------------- | ----------------------------------------------------------------------- |
| `template_versions`     | `versionLabel`   | `String?`            | `version_label`   | Edición normativa legible ("2015", "Rev. 4"). ≠ `versionNumber`.        |
| `template_versions`     | `effectiveDate`  | `DateTime? @db.Date` | `effective_date`  | Fecha efectiva; nullable (no se inventa).                               |
| `template_versions`     | `scoringConfig`  | `Json?`              | `scoring_config`  | `ScoringConfig` declarativa validada (sin funciones).                   |
| `template_versions`     | `sourceMetadata` | `Json?`              | `source_metadata` | Provenance (lista blanca; nunca texto normativo).                       |
| `template_requirements` | `guidance`       | `Json?`              | `guidance`        | `RequirementGuidance` (sin duplicar code/title/description/isCritical). |

- **Constraint**: `UNIQUE (framework_id, version_label)`
  (`template_versions_framework_version_label_key`). `version_label` es NULLABLE →
  Postgres permite múltiples NULL (versiones históricas sin etiqueta no colisionan).
- **Se conserva** `@@unique([frameworkId, versionNumber])` (control secuencial interno).
- **RLS**: no hay tablas nuevas → aplican las políticas existentes
  (`*_tenant_or_master`: `organization_id = fn_current_org() OR organization_id IS NULL`)
  y los triggers de inmutabilidad (`fn_guard_frozen_content`, `fn_guard_version_immutable`).
- **Compatibilidad**: todas las columnas nullable; datos existentes intactos; versiones
  históricas no se modifican. Verificado: 334 pruebas DB previas siguen verdes.

## versionNumber vs versionLabel

- `versionNumber` (Int, existente): secuencial interno del catálogo (1, 2, 3…).
- `versionLabel` (String?, nuevo): identidad normativa legible ("2015", "2026", "v6").
  No se confunden: `versionNumber = 3` **no** implica "ISO 9001:2015".

## Importer (`src/server/framework-import.ts`)

Pipeline con responsabilidades separadas (parte pura en `audit-engine/persistence`):

```
parseFrameworkPackage → canonicalize → hashFrameworkPackage → (plan) → persist
```

- **Atómico**: `persistFrameworkPackage(tx, pkg, opts)` opera dentro de una transacción
  (una sola). `importFrameworkPackage(pkg, opts)` abre el contexto: `withOrgContext`
  para organización, `$transaction` para maestro.
- **Respeta triggers**: crea la versión en `draft`, inserta secciones/requisitos/
  preguntas/opciones (editable sólo en draft), y **publica** al final (sella contenido +
  `contentHash`).
- **Sólo catálogo**: no crea `Audit`, `Diagnostic` ni `CAPA`.
- **Ordering**: persiste `position` desde el package normalizado (no depende del orden de inserts).
- **Master vs organización**: `scope` + `organizationId`; cross-tenant rechazado por RLS
  (`WITH CHECK`). Copia desde maestro = mecanismo existente (`sourceMasterVersionId`), no se duplica.

### contentHash determinista

`hashFrameworkPackage` = SHA-256 del contenido canónico. **No** depende de timestamps,
UUID generados, `logicalId` (handle de autoría) ni del orden incidental de claves/entidades
(se ordena por `code`). Sí cambia si cambia el contenido normativo.

### Inmutabilidad y conflictos

- `draft`: editable/importable. `published`/`archived`: inmutable (triggers de BD).
- Misma `(frameworkId, versionLabel)` con **mismo** `contentHash` → **idempotente** (reusa).
- Misma `(frameworkId, versionLabel)` con contenido **distinto** → **conflicto** (rechaza;
  nunca muta una publicada). Sin label: dedupe por `contentHash` dentro del framework.
- Un import conflictivo **no** deja versión parcial (atómico).

## Lectura (round-trip)

- `readRequirementGuidance(json)` → `RequirementGuidance` tipada (sin casts ciegos).
- `readScoringConfig(json)` → `ScoringConfig` validada; **null NO asume ISO** → `no_score`
  explícito; inválida → lanza.
- `readSourceMetadata(json)` / `validateSourceMetadata` → lista blanca de campos
  (`sourceType`, `sourceReference`, `publisher`, `licenseNote`, `contentProvenance`,
  `importedFrom`, `packageVersion`, `notes`). No es JSON arbitrario; nunca texto normativo.

## Fuera de alcance (confirmado)

Sin UI/workspace, sin ISO 9001 completo (sólo fixture para tests), sin tabla de
TransitionMapping (AUDIT-008), sin ejecución de auditoría (AUDIT-003).

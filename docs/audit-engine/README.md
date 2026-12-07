# Audit Engine — Fundación (AUDIT-001)

Motor **universal** de auditorías de C3 Sentinel. Un único motor ejecuta distintos
marcos normativos (ISO 9001, ISO 22000, FSSC 22000, NOM-251, ISO 14001, ISO 45001,
checklists corporativos). **No** hay un motor por norma (`ISO9001Engine`, etc.): la
norma es **datos** (un _Framework Package_), no código.

```
AUDIT ENGINE
    └─ FRAMEWORK (familia normativa)
         └─ FRAMEWORK VERSION (edición concreta, INMUTABLE al usarse)
              └─ FRAMEWORK PACKAGE (contenido importable/versionado)
                   └─ AUDIT (ejecución)
                        └─ REQUIREMENT EVALUATIONS (una por requisito)
                             └─ EVIDENCE / FINDINGS
                                  └─ CAPA / FOLLOW-UP (motor CAPA existente)
```

## Principio fundamental

Separación estricta entre **A. Catálogo / marco normativo** y **B. Ejecución de
auditoría**. Una auditoría histórica queda ligada a una versión **inmutable** del
framework; actualizar el framework mañana **no** altera retrospectivamente una
auditoría de ayer. En Sentinel esto ya se garantiza por dos vías combinadas:

1. **Binding de versión exacta**: `Audit.templateVersionId` apunta a una
   `TemplateVersion` concreta (no "la última").
2. **Snapshot normativo**: `AuditRequirementSnapshot` guarda una **copia inmutable**
   del requisito evaluado (código, título, texto, criticidad, preguntas/config en
   JSON), con puntero de trazabilidad al requisito original (sin FK dura, para
   sobrevivir a su borrado).

## Qué entrega AUDIT-001

Fundación **pura** (sin BD, sin UI, sin migración, sin dependencias nuevas):

- **Contratos universales** en `src/features/audit-engine/`:
  - `framework-package.ts` — `FrameworkPackage` (requisito rico), validación y
    `parse`/rechazo.
  - `scoring.ts` — motor de scoring **configurable** (progreso ≠ cumplimiento),
    no acoplado a ISO.
  - `transitions.ts` — mapeo de transición entre versiones.
  - `contracts.ts` — inmutabilidad, binding exacto, justificación de "No aplica",
    separación evaluación↔hallazgo, integración CAPA.
  - `adapters.ts` — selectores puros sobre los modelos existentes.
  - `fixtures.ts` — configs de scoring + package de muestra (paráfrasis, no oficial).
- **Documentación**: este README, [`domain-audit.md`](./domain-audit.md) (matriz de
  reutilización + AUDIT-SCHEMA-GAP) y
  [`framework-package-contract.md`](./framework-package-contract.md).
- **Tests** (`tests/audit-engine-*.test.ts`).

### Qué NO entrega (por diseño)

Catálogo ISO 9001 completo ni ninguna otra norma; mega-módulo UI de auditoría;
auditor IA; hallazgos automáticos; informe PDF; marketplace de frameworks. No se
toca el schema Prisma (ver regla de migración abajo).

## Decisiones

- **Sin `zod`.** El repositorio valida con funciones puras (`validate*(): string[]`)
  y AGENTS.md exige evitar dependencias innecesarias. El contrato ofrece `validate`,
  `parse` y rechazo equivalentes sin dependencia nueva. Cambiar a `zod` es reversible
  si se aprueba.
- **Reutilizar, no duplicar.** Casi toda la fundación ya existe en Prisma y en
  `src/server/*` / `src/features/audits/*`. AUDIT-001 añade contratos y un motor de
  scoring que **faltaba** en el camino de auditoría, y se apoya en lo existente.
- **CAPA no se reimplementa.** Un hallazgo se conecta al CAPA existente
  (`Capa.sourceType = audit_nc`, `Capa.findingId`, `AuditFinding.capaId`,
  `AuditFindingRelation.relationType = capa`).

## Regla de migración

AUDIT-001 **no** modifica `prisma/schema.prisma`. El enriquecimiento del catálogo
(guía rica por requisito, configuración de scoring persistida) se propone en
[`domain-audit.md`](./domain-audit.md) como **AUDIT-SCHEMA-GAP** y requiere
aprobación explícita antes de ejecutarse (AUDIT-002).

## Roadmap

| Tarea         | Alcance                                                     |
| ------------- | ----------------------------------------------------------- |
| **AUDIT-001** | Fundación + auditoría de dominio + contratos (esta tarea).  |
| AUDIT-002     | Alineación de persistencia / schema (si se aprueba el gap). |
| AUDIT-003     | Motor universal de ejecución de auditoría.                  |
| AUDIT-004     | Framework Package de ISO 9001.                              |
| AUDIT-005     | Workspace UX de auditoría ISO 9001.                         |
| AUDIT-006     | Hardening de hallazgos + integración CAPA.                  |
| AUDIT-007     | Informe formal de auditoría.                                |
| AUDIT-008     | Mapeo de transición/versión.                                |
| …             | ISO 22000 · FSSC 22000 · NOM-251 · ISO 14001 · ISO 45001.   |

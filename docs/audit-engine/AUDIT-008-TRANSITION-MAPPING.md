# AUDIT-008 — Comparación y mapeo de transición entre versiones de marco

Capacidad **universal** para comparar dos `FrameworkVersion` del **mismo** marco
(p. ej. una edición 2015 → 2026) y describir qué cambió. No existe ningún
`Iso9001TransitionEngine`: el motor no conoce ninguna norma concreta.

## Principio y protección histórica

El mapeo de transición describe **qué cambió** entre versiones y cómo una
organización podría prepararse. **Nunca** modifica retrospectivamente auditorías,
diagnósticos, snapshots ni reportes históricos (§12-14/§37-38). Toda la capacidad
es de **sólo lectura**. Una auditoría hecha contra la edición 2015 permanece 2015;
una nueva ejecución contra la edición 2026 se crea aparte (no se copian respuestas,
evidencia, hallazgos ni puntuación: §14-15/§38).

## Dominio reutilizado (AUDIT-001)

Se reutiliza el contrato puro `src/features/audit-engine/transitions.ts`:

- `TRANSITION_CHANGE_TYPES` = added · removed · modified · unchanged · merged · split · renumbered.
- `TRANSITION_IMPACTS` = none · low · medium · high.
- `TRANSITION_CONFIDENCE` = draft · reviewed · confirmed (↔ No verificado · Reportado · Confirmado).

**No se crea taxonomía paralela.** El motor de comparación emite su resultado con
estos mismos enums.

## Decisión de persistencia (§2) — SIN schema nuevo

Resuelto **sin migración** (0 tablas nuevas). Justificación:

1. La comparación es un **diff estructural puro** de dos `TemplateVersion` ya
   publicadas e inmutables, calculado en bloque. Identidad = **`code`** del
   requisito (el catálogo persiste requisitos por `code` único por versión; el
   `logicalId` del package NO se persiste).
2. Los mapeos normativos curados (cardinalidades N:1 / 1:N y metadata:
   descripción/impacto/confianza/acción/fuente) son **contenido versionado** del
   package/fixture, marcado con `confidence`, no filas editables → respeta la
   inmutabilidad (§9). Se proveen como **fixture de referencia** por par
   (marco, etiqueta-origen → etiqueta-destino).
3. La ejecución de la transición por la organización (§10-11) **reutiliza** el
   modelo existente (Task/Project/Program/CAPA); AUDIT-008 no persigue un gestor de
   proyectos paralelo ni persiste su propio seguimiento (§28).

→ **0 migraciones / 0 cambios de esquema / 0 dependencias.**

## Arquitectura

```
TemplateVersion A ─┐
TemplateVersion B ─┤ (requisitos por code, bulk)
fixture mappings ──┤──▶ compareFrameworkVersions (puro) ──▶ FrameworkComparison ──▶ UI
                   │     src/features/audit-engine/version-comparison.ts
getFrameworkTransition (src/server/framework-transition.ts): valida par + aísla org + overlay fixture
```

- **`compareFrameworkVersions(input)`** (puro, determinista): aplica primero los
  mapeos curados (precedencia) y luego infiere estructuralmente el resto por `code`
  (unchanged/modified/added/removed). Devuelve filas, resumen y **issues** de
  integridad. Nunca inventa correspondencias.
- **`getFrameworkTransition(org, frameworkId, from, to)`**: valida el par (mismo
  marco, distintas, destino publicado, origen publicado/archivado), aísla por
  organización (master visible a todas; privada sólo a su organización; ajena → 404),
  lee requisitos en bloque (sin N+1) y superpone el fixture curado por (código de
  marco + etiquetas de versión).
- **Ruta** `/dashboard/frameworks/[frameworkId]/transition?from=&to=`: selector de
  par + encabezado + tarjetas resumen + filtros + tabla de mapeo. Sólo lectura.

## Pares de versiones (§3) y validación (§19)

Un par válido exige: **mismo marco**, versiones **distintas**, destino
**publicado**, origen **publicado o archivado**. Rechazos: misma versión, otra
versión de otro marco (→ 404), destino borrador. Semántica de cada `changeType`:
added (0 origen / ≥1 destino), removed (≥1 origen / 0 destino), 1:1 para
modified/unchanged/renumbered, split (1 origen / ≥2 destino), merged (≥2 origen / 1
destino). Detección de huecos (§18): referencias colgantes, mapeos duplicados/
conflictivos, cardinalidades inválidas.

## Cobertura (§17)

- Origen «mapeado» = requisito con correspondencia en destino (todo salvo `removed`).
- Destino «mapeado» = requisito con correspondencia en origen (todo salvo `added`).
- Se reportan **cobertura de origen** y **de destino** por separado, con sus
  no-mapeados.

## Clickability (§27) — DATA-GAP

No existe aún una ruta de **detalle de requisito/versión**, por lo que las celdas de
requisito se renderizan como **texto plano** (código + título) para **no generar
enlaces muertos**. Follow-up: ruta de detalle de requisito y enlace desde la tabla.

## Dataset de referencia (§20/§21)

No se construye ISO 9001:2026 ni ningún package normativo real. El fixture
`transition-fixtures.ts` define un **marco de demostración** `DEMO-TRANSITION` con
dos ediciones (rev-2015 → rev-2026) y mapeos curados marcados con `confidence`,
sembrado de forma idempotente para que la UI sea demostrable de extremo a extremo.

## Tenancy (§33)

Org A no puede leer ni comparar una versión privada de Org B (→ 404). Comparaciones
master→master, org→org y master→copia-org válidas; nunca cross-tenant.

## Pruebas

- `tests/version-comparison.test.ts` (puro, 10): 1:1, added, removed, split, merged,
  renumbered, cobertura, referencias colgantes, duplicados, semántica inválida y el
  escenario completo del fixture.
- `tests/db/framework-transition.test.ts` (BD, 6): par exacto + fixture, listado,
  pares inválidos, aislamiento (→ 404), auditoría histórica inalterada, diagnóstico
  histórico inalterado.
- `tests/framework-transition-ui.test.ts` (UI/source, 11): etiquetas en español
  completas, confianza, tarjetas, filtros, columnas, sin enlaces muertos, sin UUID
  visibles, sólo lectura.

## Migraciones / esquema

**0 migraciones, 0 cambios de esquema, 0 dependencias nuevas.**

## Plan de transición de la organización (futuro)

El seguimiento organizacional de la transición (acciones, responsables, fechas) se
hará **reutilizando** Task/Project existentes mediante CTA, cuando las APIs actuales
lo permitan de forma limpia (§29). No se construye un modelo de seguimiento nuevo en
AUDIT-008.

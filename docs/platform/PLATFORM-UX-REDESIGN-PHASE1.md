# PLATFORM-UX-REDESIGN — Fase 1

Design system + app shell + dashboard interactivo + rediseño profundo de Indicadores.
Base: `main` f67df16. Rama: `feat/platform-ux-redesign-phase1`. **0 migraciones · schema sin cambios.**

## Alcance entregado (Fase 1)

A. **Design system (tokens).** `src/app/globals.css` gana un bloque aditivo con tokens de
tipografía (`--font-sans/--font-mono`, escala `--text-*`, `--weight-*`, `--leading-*`), z-index
(`--z-sidebar/topbar/drawer/overlay/tooltip`), transiciones (`--transition-fast/base`) y
breakpoints (`--bp-mobile/tablet/desktop/wide`). Reutiliza la paleta `:root` existente (sin
dispersar valores).

B. **Primitivas** — `src/app/dashboard/_components/ui-kit.tsx` (presentacionales, server-safe):
`InteractiveCard`, `KpiCard`, `StatusBadge`, `MetricTrend`, `RelatedEntityLink`, `EmptyState`,
`Skeleton`, `AlertList`, `Sparkline` (SVG), `IndicatorChart` (línea + línea de meta). Toda tarjeta
clickeable es un `<Link>` semántico (foco/teclado del navegador; `:focus-visible` en CSS); nunca
`div onClick`.

C. **App shell / navegación.** `nav-config.tsx` reagrupado por dominio operativo: **Gestión**
(Documentos, Registros, HACCP, Programas), **Cumplimiento** (Diagnósticos, Auditorías, Acciones
correctivas, Indicadores), **Análisis** (Análisis de causa, Analítica), **Operación** (Tareas,
Proyectos), **Sistema** (Configuración). Sólo rutas reales (sin «Juntas», que no existe). El
estado activo (`activeNavHref`, prefijo más largo) y el logo oficial se conservan.

D. **Indicadores (rediseño profundo — objetivo principal).** `kpis/page.tsx` pasa de una tabla
cumple/no-cumple a un **grid de `KpiCard`** (valor grande, código/dirección «mayor/menor es
mejor», condición de meta `≤/≥/=`, promedio de N periodos, tendencia con flecha y favorabilidad,
sparkline con línea de meta, borde de estado), más un panel **«Requiere atención»** para los
fuera-de-meta/alerta. El detalle `kpis/[kpiId]/page.tsx` muestra resumen (valor/meta/promedio/
tendencia), **gráfica temporal con línea de meta** + tabla accesible de la serie, definición
(dirección, medida/fórmula, frecuencia, responsable, unidad) y **trazabilidad de la fuente**
(fuente, eventos considerados, enlace a analítica). Datos 100% reales del motor KPI existente
(`listKpisWithComputation` / `computeKpiView`); view-model puro en
`src/features/analytics/indicator-view.ts`.

E. **Dashboard — clickability real.** Los enlaces de Documentos que apuntaban a la biblioteca
(que ignora los parámetros) ahora van a la lista maestra filtrable: `documents/master?due=soon`,
`?due=overdue`, `?status=effective`. Los demás KpiTiles ya navegaban a filtros válidos
(`tasks?tab=overdue`, `audits?status=follow_up`, `diagnostics?status=in_progress`).

## Decisiones

- **No reescribir el shell ni el dashboard desde cero**: ambos ya eran maduros (shell con
  `AppSidebar`/`AppTopbar`, dashboard ejecutivo con KpiTiles/alertas/tendencia). Se reagrupó la
  navegación y se corrigió la clickability en vez de rehacer, minimizando el riesgo de romper
  funcionalidad (regla I).
- **Primitivas nuevas en archivo aparte** (`ui-kit.tsx`), aditivas; no se tocaron `ui.tsx`/`exec.tsx`.
- **Topbar/buscador global**: no se añadió en esta fase (el topbar actual es intencionalmente
  mínimo); queda como Fase 2 para no introducir un control sin backend.

## Rutas de clickability (verificadas, reales)

CAPA vencidas `?overdue=1` · Tareas `?tab=overdue|due_soon` · Documentos `master?due=soon|overdue`,
`?status=effective` · Auditorías `?status=follow_up` · Proyectos `?status=active` · Indicadores
`/dashboard/kpis/{id}`. Los detalles usan el id de BD; el folio/código se muestra como texto.

## DATA-GAPS (sin migración; reportados, no inventados)

1. **INDICATOR-TARGET-HISTORY** — sólo existe una meta escalar (`KpiDefinition.target`); no hay
   histórico/versionado de metas.
2. **INDICATOR-FORMULA** — no hay fórmula libre; el cálculo usa el enum `measure` + filtros JSON.
3. **INDICATOR-MANUAL-SOURCE** — todos los valores derivan de eventos internos unificados; no hay
   fuente manual/externa (`source='documents'` no produce eventos).
4. **INDICATOR-OWNER** — `responsibleUserId` existe pero el constructor no lo captura (siempre
   null en el seed → «No configurado»). Se muestra pero está sin cablear en la creación.
5. **HACCP-READINESS-METRIC** y **RECORDS-ONTIME-METRIC** — no existen como servicios de resumen;
   el dashboard no muestra esas tarjetas (no se inventó número).

## No incluido (Fase 2+)

Topbar con buscador global; skeletons en todas las pantallas; landings propias por módulo
(Documentos/Registros/HACCP/Programas/Auditorías/CAPA/Tareas/Proyectos/Juntas, sección F); drawer
de sidebar en móvil con focus-trap; Audit Engine / Framework Packages (bloque posterior).

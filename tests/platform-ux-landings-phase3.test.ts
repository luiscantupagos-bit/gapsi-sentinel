/**
 * PLATFORM-UX-REDESIGN fase 3 — landings «resumen primero» de CALIDAD: CAPA, Tareas y HACCP.
 * Aserciones de fuente: uso de primitivas Fase 1-2 (sin estilos duplicados), métricas/filtros
 * clickeables, distribuciones, carga por responsable, cross-nav real, folios en vez de UUID,
 * estados honestos («No configurado»/DATA-GAP), tablas como SEGUNDA capa, skeletons, y — crítico —
 * que la landing HACCP REUTILICE la metodología (readiness canónico) en vez de reimplementarla.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(resolve(here, rel), 'utf8');
const exists = (rel: string) => existsSync(resolve(here, rel));
const base = '../src/app/dashboard';
const server = '../src/server';

const capaLanding = read(`${base}/capa/page.tsx`);
const capaList = read(`${base}/capa/list/page.tsx`);
const tasksLanding = read(`${base}/tasks/page.tsx`);
const tasksList = read(`${base}/tasks/list/page.tsx`);
const haccpLanding = read(`${base}/haccp/page.tsx`);
const haccpList = read(`${base}/haccp/list/page.tsx`);
const haccpLandingServer = read(`${server}/haccp-landing.ts`);
const dashboard = read(`${base}/page.tsx`);

// Un UUID «crudo» como texto visible sería fuga; las landings muestran folios/códigos, nunca ids.
const UUID_RE = /["'>][0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

describe('A. Landing CAPA — resumen primero', () => {
  it('reutiliza primitivas compartidas (sin estilos duplicados)', () => {
    expect(capaLanding).toContain('MetricCard');
    expect(capaLanding).toContain('AlertList');
    expect(capaLanding).toContain('DistributionBar');
    expect(capaLanding).toContain('RankedBars');
    expect(capaLanding).toContain('ui-metric-grid');
  });
  it('métricas clickeables: abiertas→listado, vencidas→overdue', () => {
    expect(capaLanding).toContain('/dashboard/capa/list');
    expect(capaLanding).toContain('/dashboard/capa/list?overdue=1');
  });
  it('distribución por etapa (8D = lente de reporte) y por origen', () => {
    expect(capaLanding).toContain('Distribución por etapa');
    expect(capaLanding).toContain('Distribución por origen');
    expect(capaLanding).toContain('byStatus');
  });
  it('carga por responsable con enlace a listado filtrado', () => {
    expect(capaLanding).toContain('responsibleLoad');
    expect(capaLanding).toContain('/dashboard/capa/list?responsible=');
  });
  it('actividad reciente usa folio clickeable hacia la CAPA por id', () => {
    expect(capaLanding).toMatch(/\/dashboard\/capa\/\$\{h\.capaId\}/);
    expect(capaLanding).toContain('code={h.folio}');
  });
  it('separa implementación de eficacia (no las confunde)', () => {
    expect(capaLanding).toContain('Implementación y eficacia');
    expect(capaLanding).toContain('Eficacia verificada');
  });
  it('tabla como SEGUNDA capa + skeleton', () => {
    expect(capaList).toContain('<table');
    expect(capaList).toContain('/dashboard/capa');
    expect(exists(`${base}/capa/loading.tsx`)).toBe(true);
  });
  it('etiquetas en español y sin UUID crudo', () => {
    expect(capaLanding).toContain('Abiertas');
    expect(UUID_RE.test(capaLanding)).toBe(false);
    expect(UUID_RE.test(capaList)).toBe(false);
  });
});

describe('B. Landing Tareas — resumen primero', () => {
  it('reutiliza primitivas compartidas', () => {
    expect(tasksLanding).toContain('MetricCard');
    expect(tasksLanding).toContain('AlertList');
    expect(tasksLanding).toContain('DistributionBar');
    expect(tasksLanding).toContain('RankedBars');
    expect(tasksLanding).toContain('ui-metric-grid');
  });
  it('clickabilidad: vencidas/hoy/alta prioridad → listado filtrado', () => {
    expect(tasksLanding).toContain('/dashboard/tasks/list?tab=overdue');
    expect(tasksLanding).toContain('/dashboard/tasks/list?tab=due_today');
    expect(tasksLanding).toContain('/dashboard/tasks/list?tab=high_priority');
  });
  it('% cerradas en tiempo y recurrencias (de programa) reales', () => {
    expect(tasksLanding).toContain('onTime');
    expect(tasksLanding).toContain('recurrentCount');
    expect(tasksLanding).toContain('Cerradas en tiempo');
  });
  it('distribución por estado y por origen; carga por responsable', () => {
    expect(tasksLanding).toContain('byStatus');
    expect(tasksLanding).toContain('byOrigin');
    expect(tasksLanding).toContain('workload');
    expect(tasksLanding).toContain('responsible=');
  });
  it('actividad reciente enlaza a la tarea por id con folio', () => {
    expect(tasksLanding).toMatch(/\/dashboard\/tasks\/\$\{r\.id\}/);
    expect(tasksLanding).toContain('code={r.folio}');
  });
  it('segunda capa añade pestañas Hoy y Alta prioridad y soporta ?responsible=', () => {
    expect(tasksList).toContain("key: 'due_today'");
    expect(tasksList).toContain("key: 'high_priority'");
    expect(tasksList).toContain('responsible');
    expect(tasksList).toContain('<GlobalTaskTable');
  });
  it('skeleton de carga y sin UUID crudo', () => {
    expect(exists(`${base}/tasks/loading.tsx`)).toBe(true);
    expect(UUID_RE.test(tasksLanding)).toBe(false);
    expect(UUID_RE.test(tasksList)).toBe(false);
  });
});

describe('C. Landing HACCP — resumen primero (UX-only)', () => {
  it('reutiliza primitivas compartidas incl. ProgressMeter (readiness)', () => {
    expect(haccpLanding).toContain('MetricCard');
    expect(haccpLanding).toContain('AlertList');
    expect(haccpLanding).toContain('ProgressMeter');
    expect(haccpLanding).toContain('StatusBadge');
    expect(haccpLanding).toContain('ui-metric-grid');
  });
  it('tarjeta de plan: código → workspace y conteos PCC/PPRO/PPR', () => {
    expect(haccpLanding).toMatch(/\/dashboard\/haccp\/\$\{p\.id\}/);
    expect(haccpLanding).toContain('code={p.code}');
    expect(haccpLanding).toContain('PCC');
    expect(haccpLanding).toContain('PPRO');
    expect(haccpLanding).toContain('PPR');
  });
  it('validaciones pendientes y verificaciones vencidas/próximas visibles', () => {
    expect(haccpLanding).toContain('Validaciones pendientes');
    expect(haccpLanding).toContain('Verificaciones vencidas');
    expect(haccpLanding).toContain('Verificaciones próximas');
  });
  it('cross-nav de verificación: tarea → registro → tab del workspace', () => {
    expect(haccpLanding).toMatch(/\/dashboard\/tasks\/\$\{v\.taskId\}/);
    expect(haccpLanding).toMatch(/\/dashboard\/records\/\$\{v\.recordId\}/);
    expect(haccpLanding).toContain('?tab=verification');
  });
  it('registros HACCP recientes enlazan al registro por id', () => {
    expect(haccpLanding).toMatch(/\/dashboard\/records\/\$\{r\.id\}/);
    expect(haccpLanding).toContain('code={r.recordNumber}');
  });
  it('HACCP → CAPA marcado como DATA-GAP «No configurado» (sin inventar vínculo)', () => {
    expect(haccpLanding).toContain('No configurado');
    expect(haccpLanding).toContain('HACCP-CAPA-LINK');
  });
  it('estado honesto para planes sin versión', () => {
    expect(haccpLanding).toContain('Sin versión activa');
  });
  it('tabla como SEGUNDA capa + skeleton; etiquetas en español, sin UUID crudo', () => {
    expect(haccpList).toContain('<table');
    expect(haccpList).toContain('Volver al resumen');
    expect(exists(`${base}/haccp/loading.tsx`)).toBe(true);
    expect(UUID_RE.test(haccpLanding)).toBe(false);
    expect(UUID_RE.test(haccpList)).toBe(false);
  });
});

describe('D. HACCP landing REUTILIZA la metodología (no la reimplementa)', () => {
  it('usa el readiness canónico y el builder del plan formal existentes', () => {
    expect(haccpLandingServer).toContain('computeHaccpReadiness');
    expect(haccpLandingServer).toContain('buildHaccpFormalPlan');
    expect(haccpLandingServer).toContain('getVerifications');
    expect(haccpLandingServer).toContain('listHaccpPlans');
  });
  it('readiness se deriva contando pasos «complete» (no recomputa reglas)', () => {
    expect(haccpLandingServer).toMatch(/computeHaccpReadiness\(formal\)/);
    expect(haccpLandingServer).toContain("r.status === 'complete'");
  });
  it('no reimplementa el árbol de decisión ni la clasificación PCC/PPRO/PPR', () => {
    expect(haccpLandingServer).not.toContain('resolveClassification');
    expect(haccpLandingServer).not.toContain('decisionTree');
    expect(haccpLandingServer).not.toContain('TREE');
  });
  it('documenta el DATA-GAP y la nota de desempeño del agregado', () => {
    expect(haccpLandingServer).toContain('HACCP-CAPA-LINK');
    expect(haccpLandingServer).toContain('HACCP-LANDING-AGGREGATE-PERF');
  });
});

describe('E. Navegación contextual del Dashboard hacia Tareas (cierre fase 3)', () => {
  it('el KPI «Tareas vencidas» abre la segunda capa YA filtrada, no la landing que ignora ?tab=', () => {
    expect(dashboard).toContain('/dashboard/tasks/list?tab=overdue');
    expect(dashboard).not.toContain('/dashboard/tasks?tab=overdue');
  });
  it('los enlaces de inicio a Tareas (home) siguen apuntando a la landing resumen', () => {
    // El contexto filtrado va a /list?tab=; los accesos de «ir al módulo» sí van a la landing.
    expect(dashboard).toMatch(/href="\/dashboard\/tasks"/);
  });
});

/**
 * PLATFORM-UX-REDESIGN Fase 4 — GESTIÓN EMPRESARIAL. Landing «resumen primero» de Proyectos con la
 * tabla como SEGUNDA capa (/list), vista transversal «Mi trabajo» compuesta de servicios existentes,
 * navegación contextual del Dashboard hacia la segunda capa y ausencia de módulos inventados
 * (Juntas/Acuerdos no existe → no se construye). Aserciones de FUENTE: primitivas compartidas (sin
 * estilos duplicados), clickabilidad hacia subconjuntos reales, folios en vez de UUID, datos reales
 * (sin métricas financieras/riesgo inventadas), skeletons.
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

const projectsLanding = read(`${base}/projects/page.tsx`);
const projectsList = read(`${base}/projects/list/page.tsx`);
const myWork = read(`${base}/my-work/page.tsx`);
const myWorkServer = read(`${server}/my-work.ts`);
const projectsServer = read(`${server}/projects.ts`);
const navConfig = read(`${base}/_components/nav-config.tsx`);
const dashboard = read(`${base}/page.tsx`);

// Un UUID «crudo» como texto visible sería fuga; las landings muestran folios/códigos, nunca ids.
const UUID_RE = /["'>][0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

describe('A. Landing Proyectos — resumen primero', () => {
  it('reutiliza primitivas compartidas (sin estilos duplicados)', () => {
    expect(projectsLanding).toContain('MetricCard');
    expect(projectsLanding).toContain('AlertList');
    expect(projectsLanding).toContain('DistributionBar');
    expect(projectsLanding).toContain('ProgressMeter');
    expect(projectsLanding).toContain('RankedBars');
    expect(projectsLanding).toContain('ui-metric-grid');
  });
  it('métricas clickeables hacia subconjuntos reales de la segunda capa', () => {
    expect(projectsLanding).toContain('/dashboard/projects/list');
    expect(projectsLanding).toContain('/dashboard/projects/list?status=active');
    expect(projectsLanding).toContain('/dashboard/projects/list?status=planned');
    expect(projectsLanding).toContain('/dashboard/projects/list?risk=1');
  });
  it('tareas de proyecto vencidas hacen cross-nav a Tareas (no se duplica el módulo)', () => {
    expect(projectsLanding).toContain('/dashboard/tasks/list?tab=overdue');
  });
  it('distribución por estado y por tipo; carga por responsable con enlace filtrado', () => {
    expect(projectsLanding).toContain('byStatus');
    expect(projectsLanding).toContain('byType');
    expect(projectsLanding).toContain('responsibleLoad');
    expect(projectsLanding).toContain('/dashboard/projects/list?responsible=');
  });
  it('hitos próximos/vencidos enlazan a su proyecto por id usando el folio', () => {
    expect(projectsLanding).toMatch(/\/dashboard\/projects\/\$\{m\.projectId\}/);
    expect(projectsLanding).toContain('code={m.projectFolio');
  });
  it('proyectos recientes enlazan al proyecto por id con folio', () => {
    expect(projectsLanding).toMatch(/\/dashboard\/projects\/\$\{r\.id\}/);
    expect(projectsLanding).toContain('code={r.folio}');
  });
  it('avance promedio solo sobre activos, con estado honesto «Sin base»', () => {
    expect(projectsLanding).toContain('Avance prom. (activos)');
    expect(projectsLanding).toContain('Sin base');
  });
  it('etiquetas en español y sin UUID crudo', () => {
    expect(projectsLanding).toContain('Activos');
    expect(projectsLanding).toContain('En riesgo');
    expect(UUID_RE.test(projectsLanding)).toBe(false);
  });
});

describe('B. Proyectos — tabla como SEGUNDA capa (/list)', () => {
  it('reubica la tabla con filtros y back link al resumen', () => {
    expect(projectsList).toContain('ProjectTable');
    expect(projectsList).toContain('Volver al resumen de proyectos');
    expect(projectsList).toContain('name="status"');
    expect(projectsList).toContain('name="type"');
    expect(projectsList).toContain('name="responsible"');
  });
  it('soporta el subconjunto «en riesgo» (?risk=1) sobre datos reales (overdue)', () => {
    expect(projectsList).toContain("sp.risk === '1'");
    expect(projectsList).toContain('r.overdue');
  });
  it('skeleton de carga y sin UUID crudo', () => {
    expect(exists(`${base}/projects/loading.tsx`)).toBe(true);
    expect(UUID_RE.test(projectsList)).toBe(false);
  });
});

describe('C. Aggregador de Proyectos — composición, sin inventar datos ni esquema', () => {
  it('compone sobre consultas existentes (project.findMany + task.count + listMilestones)', () => {
    expect(projectsServer).toContain('getProjectsLanding');
    expect(projectsServer).toContain('listMilestones(organizationId)');
  });
  it('NO introduce campos financieros ni de riesgo estructurado (no existen)', () => {
    expect(projectsServer).not.toMatch(/\bbudget\b/);
    expect(projectsServer).not.toMatch(/\bbenefit\b/i);
    expect(projectsServer).not.toMatch(/\broi\b/i);
  });
});

describe('D. «Mi trabajo» — vista transversal por usuario, compuesta', () => {
  it('reutiliza primitivas y no duplica un agregador nuevo', () => {
    expect(myWork).toContain('MetricCard');
    expect(myWork).toContain('RelatedEntityLink');
    expect(myWork).toContain('StatusBadge');
    expect(myWork).toContain('ui-metric-grid');
  });
  it('se compone de servicios existentes: tareas scope=mine + proyectos por responsable', () => {
    expect(myWorkServer).toContain('listGlobalTasks');
    expect(myWorkServer).toContain("scope: 'mine'");
    expect(myWorkServer).toContain('listProjects');
    expect(myWorkServer).toContain('responsibleUserId: userId');
  });
  it('métricas navegan a subconjuntos reales (mis tareas / mis proyectos / riesgo)', () => {
    expect(myWork).toContain('/dashboard/tasks/list?tab=mine');
    expect(myWork).toContain('/dashboard/projects/list?responsible=');
    expect(myWork).toContain('&risk=1');
  });
  it('tareas propias enlazan a su detalle; sin UUID crudo', () => {
    expect(myWork).toContain('href={task.href}');
    expect(myWork).toContain('code={task.code}');
    expect(UUID_RE.test(myWork)).toBe(false);
  });
  it('estados vacíos honestos para quien no tiene tareas o proyectos', () => {
    expect(myWork).toContain('No tienes tareas abiertas asignadas.');
    expect(myWork).toContain('No eres responsable de ningún proyecto.');
  });
});

describe('E. Navegación: nav incluye «Mi trabajo» y Dashboard usa la segunda capa', () => {
  it('nav-config agrega «Mi trabajo» en Operación (ruta real)', () => {
    expect(navConfig).toContain("label: 'Mi trabajo'");
    expect(navConfig).toContain('/dashboard/my-work');
  });
  it('sigue SIN módulos inventados: no hay ITEM «Juntas»/«Acuerdos» ni rutas', () => {
    // El comentario de nav-config puede mencionar «Juntas» para documentar por qué NO existe;
    // lo que no debe haber es un item de navegación ni una ruta real hacia esos módulos.
    expect(navConfig).not.toContain("label: 'Juntas'");
    expect(navConfig).not.toContain("label: 'Acuerdos'");
    expect(navConfig).not.toContain('/dashboard/meetings');
    expect(navConfig).not.toContain('/dashboard/agreements');
    expect(exists(`${base}/meetings/page.tsx`)).toBe(false);
    expect(exists(`${base}/agreements/page.tsx`)).toBe(false);
  });
  it('el mini-resumen de Proyectos del Dashboard abre la segunda capa filtrada', () => {
    expect(dashboard).toContain('/dashboard/projects/list?status=active');
    expect(dashboard).toContain('/dashboard/projects/list?risk=1');
    expect(dashboard).not.toContain('/dashboard/projects?status=active');
  });
});

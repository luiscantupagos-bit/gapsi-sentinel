/**
 * PLATFORM-UX-REDESIGN fase 1 (cierre de alcance) — topbar derivado de la ruta, buscador global
 * (shell honesto), drawer móvil accesible, skeletons de carga y regresión de hidratación del
 * Dashboard. Pruebas puras (page-meta / global-search) + aserciones de fuente del chrome.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { pageMeta } from '@/features/navigation/page-meta';
import {
  normalizeText,
  searchModules,
  runSources,
  type SearchSource,
} from '@/features/navigation/global-search';
import { NAV_ITEMS } from '@/app/dashboard/_components/nav-config';

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(resolve(here, rel), 'utf8');
const base = '../src/app/dashboard';
const appShell = read(`${base}/_components/AppShell.tsx`);
const appTopbar = read(`${base}/_components/AppTopbar.tsx`);
const appSidebar = read(`${base}/_components/AppSidebar.tsx`);
const globalSearch = read(`${base}/_components/GlobalSearch.tsx`);
const layout = read(`${base}/layout.tsx`);
const exec = read(`${base}/_components/exec.tsx`);
const globalsCss = read('../src/app/globals.css');
const dashLoading = read(`${base}/loading.tsx`);
const kpisLoading = read(`${base}/kpis/loading.tsx`);
const kpiDetailLoading = read(`${base}/kpis/[kpiId]/loading.tsx`);

describe('A. Título y contexto de página (derivados de la ruta)', () => {
  it('el Panel se titula «Dashboard» con su contexto', () => {
    const m = pageMeta('/dashboard');
    expect(m.title).toBe('Dashboard');
    expect(m.subtitle).toMatch(/Resumen/i);
  });
  it('Indicadores lleva título y subtítulo reales', () => {
    const m = pageMeta('/dashboard/kpis');
    expect(m.title).toBe('Indicadores');
    expect(m.subtitle).toMatch(/desempeño/i);
  });
  it('un detalle conserva el título del módulo (prefijo más específico)', () => {
    expect(pageMeta('/dashboard/kpis/abc-123').title).toBe('Indicadores');
    expect(pageMeta('/dashboard/documents/master').title).toBe('Documentos');
  });
  it('ruta desconocida/vacía cae al nombre del producto (sin inventar)', () => {
    expect(pageMeta('').title).toBe('C3 Sentinel');
  });
});

describe('B. Buscador global — motor puro y honesto', () => {
  it('normaliza acentos y mayúsculas', () => {
    expect(normalizeText('  Índicadóres ')).toBe('indicadores');
  });
  it('encuentra módulos reales (acento/caso-insensible) hacia rutas reales', () => {
    const r = searchModules(NAV_ITEMS, 'IND');
    expect(r.length).toBeGreaterThan(0);
    const ind = r.find((x) => x.label === 'Indicadores');
    expect(ind).toBeTruthy();
    expect(ind!.href).toBe('/dashboard/kpis');
    expect(ind!.group).toBe('Módulos');
    for (const x of r) expect(x.href.startsWith('/dashboard')).toBe(true);
  });
  it('consulta vacía ⇒ sin resultados (no lista todo)', () => {
    expect(searchModules(NAV_ITEMS, '')).toEqual([]);
    expect(runSources([(q) => searchModules(NAV_ITEMS, q)], '   ')).toEqual([]);
  });
  it('sin coincidencia ⇒ sin resultados inventados', () => {
    expect(searchModules(NAV_ITEMS, 'zzz-no-existe')).toEqual([]);
  });
  it('runSources compone fuentes (future-ready) y conserva orden', () => {
    const modulos: SearchSource = (q) => searchModules(NAV_ITEMS, q);
    const extra: SearchSource = () => [
      { id: 'x:1', label: 'Extra', href: '/dashboard', group: 'Otro' },
    ];
    const out = runSources([modulos, extra], 'doc');
    expect(out.some((r) => r.label === 'Documentos')).toBe(true);
    expect(out[out.length - 1]!.group).toBe('Otro');
  });
  it('los ids no exponen UUID (prefijo mod:href)', () => {
    for (const r of searchModules(NAV_ITEMS, 'a')) {
      expect(r.id).toMatch(/^mod:\/dashboard/);
    }
  });
});

describe('C. GlobalSearch — combobox accesible y estado vacío honesto', () => {
  it('es un combobox con listbox y navegación por teclado', () => {
    expect(globalSearch).toContain('role="combobox"');
    expect(globalSearch).toContain('aria-expanded');
    expect(globalSearch).toContain('aria-controls');
    expect(globalSearch).toContain('aria-activedescendant');
    expect(globalSearch).toContain('role="listbox"');
    expect(globalSearch).toContain('role="option"');
    expect(globalSearch).toContain("e.key === 'Escape'");
    expect(globalSearch).toContain("e.key === 'ArrowDown'");
    expect(globalSearch).toContain("e.key === 'Enter'");
  });
  it('placeholder en español y estado vacío que anticipa (no inventa)', () => {
    expect(globalSearch).toContain('Buscar módulos');
    expect(globalSearch).toContain('próxima fase');
    expect(globalSearch).toContain('runSources');
  });
});

describe('D. Drawer móvil — accesibilidad y control de foco', () => {
  it('el botón de menú declara estado y controla el sidebar', () => {
    expect(appTopbar).toContain('aria-expanded={menuOpen}');
    expect(appTopbar).toContain('aria-controls="app-sidebar"');
    expect(appTopbar).toContain('Abrir navegación');
    expect(appTopbar).toContain('Cerrar navegación');
  });
  it('el topbar deriva título/contexto de la ruta y monta el buscador', () => {
    expect(appTopbar).toContain('pageMeta');
    expect(appTopbar).toContain('<GlobalSearch');
    // el título es chrome (no <h1>) para no competir con el encabezado de página
    expect(appTopbar).toContain('className="topbar__title"');
    expect(appTopbar).not.toMatch(/<h1[^>]*topbar__title/);
  });
  it('el sidebar es drawer identificable e inerte al cerrarse en móvil', () => {
    expect(appSidebar).toContain('id="app-sidebar"');
    expect(appSidebar).toContain('inert={hidden');
    expect(appSidebar).toContain('onClick={onNavigate}');
    expect(appSidebar).toContain('forwardRef');
  });
  it('AppShell gobierna Escape, foco de retorno, breakpoint y cierre por ruta', () => {
    expect(appShell).toContain("e.key === 'Escape'");
    expect(appShell).toContain('menuButtonRef.current?.focus()');
    expect(appShell).toContain('(max-width: 768px)');
    expect(appShell).toContain('[pathname]'); // cierra al cambiar de ruta
    expect(appShell).toContain('shell__scrim');
    expect(appShell).toContain("e.key === 'Tab'"); // trampa de foco
  });
  it('el layout monta el shell unificado', () => {
    expect(layout).toContain('AppShell');
  });
  it('CSS: drawer, scrim, botón de menú y buscador', () => {
    expect(globalsCss).toContain('.sidebar.is-open');
    expect(globalsCss).toContain('.shell__scrim');
    expect(globalsCss).toContain('.topbar__menu');
    expect(globalsCss).toContain('.gsearch__input');
    expect(globalsCss).toContain('.topbar__title');
  });
});

describe('E. Skeletons de carga conectados', () => {
  it('hay loading.tsx en dashboard, lista y detalle de indicadores', () => {
    for (const f of [dashLoading, kpisLoading, kpiDetailLoading]) {
      expect(f).toContain('Skeleton');
      expect(f).toContain('aria-busy');
    }
  });
  it('el dashboard aproxima KPIs y tarjetas; el detalle aproxima la gráfica', () => {
    expect(dashLoading).toContain('SkeletonCard');
    expect(kpiDetailLoading).toContain('220px'); // bloque de gráfica
  });
});

describe('F. Regresión de hidratación del Dashboard (SVG <title>)', () => {
  it('el <title> del gauge usa UN string interpolado (sin hijos mixtos)', () => {
    expect(exec).toContain('`Cumplimiento: ${clamped}%`');
    // la forma con hijos mixtos (texto + expresión) reintroduce el desajuste
    expect(exec).not.toContain('<title>Cumplimiento: {clamped}%</title>');
  });
  it('el <title> de la tendencia también es un string único', () => {
    expect(exec).toContain('`${months[i]} · ${s.label}: ${v}`');
  });
  it('no se parchea con suppressHydrationWarning', () => {
    expect(exec).not.toContain('suppressHydrationWarning');
  });
});

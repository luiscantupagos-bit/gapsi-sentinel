/**
 * PLATFORM-UX-REDESIGN fase 1 — aserciones de fuente: design system, shell, dashboard interactivo
 * e indicadores. Navegación a rutas reales, clickability semántica, español, sin UUID crudos.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { NAV_GROUPS, NAV_ITEMS, activeNavHref } from '@/app/dashboard/_components/nav-config';

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(resolve(here, rel), 'utf8');
const base = '../src/app/dashboard';
const uiKit = read(`${base}/_components/ui-kit.tsx`);
const kpisList = read(`${base}/kpis/page.tsx`);
const kpisDetail = read(`${base}/kpis/[kpiId]/page.tsx`);
const dashboard = read(`${base}/page.tsx`);
const globalsCss = read('../src/app/globals.css');

describe('A. Design system — tokens y primitivas', () => {
  it('define tokens extendidos (tipografía, z-index, transiciones, breakpoints)', () => {
    expect(globalsCss).toContain('--font-sans');
    expect(globalsCss).toContain('--text-base');
    expect(globalsCss).toContain('--z-sidebar');
    expect(globalsCss).toContain('--transition-fast');
    expect(globalsCss).toContain('--bp-tablet');
  });
  it('exporta las primitivas reutilizables', () => {
    for (const comp of [
      'InteractiveCard',
      'KpiCard',
      'StatusBadge',
      'MetricTrend',
      'RelatedEntityLink',
      'EmptyState',
      'Skeleton',
      'AlertList',
      'Sparkline',
      'IndicatorChart',
    ]) {
      expect(uiKit).toContain(`export function ${comp}`);
    }
  });
  it('las tarjetas clickeables usan <Link> semántico (no div onClick)', () => {
    expect(uiKit).toContain('next/link');
    expect(uiKit).not.toMatch(/<div[^>]*onClick/);
    expect(globalsCss).toContain('.ui-card--interactive:focus-visible'); // foco accesible en CSS
  });
});

describe('B. Shell — navegación reagrupada a rutas reales', () => {
  it('agrupa por Gestión / Cumplimiento / Análisis / Operación / Sistema', () => {
    const titles = NAV_GROUPS.map((g) => g.title);
    expect(titles).toContain('Gestión');
    expect(titles).toContain('Cumplimiento');
    expect(titles).toContain('Análisis');
    expect(titles).toContain('Operación');
    expect(titles).toContain('Sistema');
  });
  it('Indicadores vive en Cumplimiento y todos los href son internos reales', () => {
    const cumpl = NAV_GROUPS.find((g) => g.title === 'Cumplimiento')!;
    expect(cumpl.items.some((i) => i.href === '/dashboard/kpis' && i.label === 'Indicadores')).toBe(
      true,
    );
    for (const item of NAV_ITEMS) expect(item.href.startsWith('/dashboard')).toBe(true);
  });
  it('no incluye rutas inexistentes (Juntas)', () => {
    expect(NAV_ITEMS.some((i) => /junta/i.test(i.label))).toBe(false);
  });
  it('activeNavHref resuelve el prefijo más largo', () => {
    expect(activeNavHref('/dashboard/kpis/abc')).toBe('/dashboard/kpis');
    expect(activeNavHref('/dashboard')).toBe('/dashboard');
  });
});

describe('C. Dashboard — clickability a listas filtradas reales', () => {
  it('KpiTiles navegan a filtros válidos', () => {
    // PLATFORM-UX-REDESIGN fase 3: Tareas usa la SEGUNDA capa /list, que SÍ aplica ?tab=
    // (la landing resumen-primero ignora el parámetro), igual que Documentos → master.
    expect(dashboard).toContain('/dashboard/tasks/list?tab=overdue');
    expect(dashboard).not.toContain('/dashboard/tasks?tab=overdue');
    expect(dashboard).toContain('/dashboard/audits?status=follow_up');
    expect(dashboard).toContain('/dashboard/diagnostics?status=in_progress');
  });
  it('los documentos enlazan a la lista maestra filtrable (no a la biblioteca que ignora params)', () => {
    expect(dashboard).toContain('/dashboard/documents/master?due=soon');
    expect(dashboard).toContain('/dashboard/documents/master?due=overdue');
    expect(dashboard).toContain('/dashboard/documents/master?status=effective');
  });
});

describe('D. Indicadores — tarjetas, metas, tendencia, trazabilidad', () => {
  it('la lista usa KpiCard clickeable y no la tabla cumple/no-cumple', () => {
    expect(kpisList).toContain('KpiCard');
    expect(kpisList).toContain('ui-kpi-grid');
    expect(kpisList).toContain('/dashboard/kpis/${d.id}');
    expect(kpisList).toContain('AlertList'); // requiere atención
  });
  it('el detalle muestra gráfica con meta, promedio, dirección y trazabilidad de fuente', () => {
    expect(kpisDetail).toContain('IndicatorChart');
    expect(kpisDetail).toContain('Trazabilidad de la fuente');
    expect(kpisDetail).toContain('seriesAverage');
    expect(kpisDetail).toContain('Responsable');
    expect(kpisDetail).toContain('Eventos considerados');
  });
  it('muestra el CÓDIGO del indicador (folio), no el id; el id sólo va en el href', () => {
    // La tarjeta recibe code=d.code (visible) y href con d.id (no visible como texto).
    expect(kpisList).toContain('code={d.code}');
    expect(uiKit).toContain('{p.code}');
  });
});

describe('E. Estados vacíos y español', () => {
  it('usa EmptyState explicativo en vez de «—»', () => {
    expect(kpisList).toContain('EmptyState');
    expect(uiKit).toContain('ui-empty');
  });
});

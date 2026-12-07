/**
 * PLATFORM-UX-REDESIGN fase 2 — landings «resumen primero» de Documentos, Registros y Programas.
 * Pruebas puras (grupos de origen, vencimiento de ocurrencias, etiquetas/folios) + aserciones de
 * fuente de las landings: métricas, distribución, enlaces filtrados, cross-nav, folios clickeables,
 * estados vacíos honestos, tablas como segunda capa, skeletons y ausencia de UUID visible.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  sourceGroupOf,
  resolveSourceGroup,
  recordStatusLabel,
  formatRecordNumber,
} from '@/features/records/record-state';
import { isItemOverdue, programItemStatusLabel } from '@/features/audits/program-state';

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(resolve(here, rel), 'utf8');
const exists = (rel: string) => existsSync(resolve(here, rel));
const base = '../src/app/dashboard';

const documentsLanding = read(`${base}/documents/page.tsx`);
const recordsLanding = read(`${base}/records/page.tsx`);
const recordsList = read(`${base}/records/list/page.tsx`);
const recordsIndex = read(`${base}/records/_components/RecordsIndex.tsx`);
const programsLanding = read(`${base}/audits/programs/page.tsx`);

// Un UUID «crudo» renderizado como texto visible sería una fuga (§38). Las landings deben mostrar
// folios/códigos, nunca ids; esta regex detecta un literal UUID incrustado en el JSX.
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

describe('A. Grupos de origen de registros (puro)', () => {
  it('mapea cada sourceType a su grupo', () => {
    expect(sourceGroupOf('haccp_control_plan')).toBe('haccp');
    expect(sourceGroupOf('haccp_verification')).toBe('haccp');
    expect(sourceGroupOf('program')).toBe('program');
    expect(sourceGroupOf('audit')).toBe('audit');
    expect(sourceGroupOf('manual')).toBe('manual');
  });
  it('un origen nulo o desconocido cae a «manual» (sin inventar)', () => {
    expect(sourceGroupOf(null)).toBe('manual');
    expect(sourceGroupOf(undefined)).toBe('manual');
    expect(sourceGroupOf('inexistente')).toBe('manual');
  });
  it('resuelve un grupo a sus sourceType reales', () => {
    expect(resolveSourceGroup('haccp')).toEqual(['haccp_control_plan', 'haccp_verification']);
    expect(resolveSourceGroup('manual')).toEqual(['manual']);
  });
  it('un grupo inexistente o vacío resuelve a null', () => {
    expect(resolveSourceGroup('nope')).toBeNull();
    expect(resolveSourceGroup(null)).toBeNull();
    expect(resolveSourceGroup('')).toBeNull();
  });
});

describe('B. Vencimiento de ocurrencias del programa (puro)', () => {
  const today = '2026-12-07';
  it('una ocurrencia marcada «overdue» siempre está vencida', () => {
    expect(isItemOverdue('overdue', null, today)).toBe(true);
    expect(isItemOverdue('overdue', '2027-01-01', today)).toBe(true);
  });
  it('pendiente con fecha anterior a hoy está vencida', () => {
    expect(isItemOverdue('planned', '2026-12-01', today)).toBe(true);
    expect(isItemOverdue('scheduled', '2026-11-30', today)).toBe(true);
  });
  it('futura o sin fecha no está vencida', () => {
    expect(isItemOverdue('planned', '2026-12-31', today)).toBe(false);
    expect(isItemOverdue('planned', null, today)).toBe(false);
  });
  it('ejecutada o cancelada nunca está vencida aunque la fecha pasó', () => {
    expect(isItemOverdue('executed', '2026-01-01', today)).toBe(false);
    expect(isItemOverdue('cancelled', '2026-01-01', today)).toBe(false);
  });
});

describe('C. Etiquetas y folios (puro, español, sin UUID)', () => {
  it('estados en español', () => {
    expect(recordStatusLabel('submitted')).toBe('Enviado');
    expect(recordStatusLabel('closed')).toBe('Cerrado');
    expect(programItemStatusLabel('executed')).toBe('Ejecutada');
    expect(programItemStatusLabel('overdue')).toBe('Vencida');
  });
  it('un estado desconocido se devuelve tal cual (sin romper)', () => {
    expect(programItemStatusLabel('zzz')).toBe('zzz');
  });
  it('el folio de registro es legible REG-AAAA-######', () => {
    expect(formatRecordNumber(2026, 1)).toBe('REG-2026-000001');
  });
});

describe('D. Landing de Documentos — resumen primero', () => {
  it('usa primitivas de Fase 1 (métricas + distribución)', () => {
    expect(documentsLanding).toContain('MetricCard');
    expect(documentsLanding).toContain('DistributionBar');
    expect(documentsLanding).toContain('ui-metric-grid');
  });
  it('tarjetas enlazan al listado maestro filtrado (no muertas)', () => {
    expect(documentsLanding).toContain('/dashboard/documents/master?status=effective');
    expect(documentsLanding).toContain('/dashboard/documents/master?due=overdue');
  });
  it('actividad reciente enlaza a la entidad por id y muestra el código', () => {
    expect(documentsLanding).toMatch(/\/dashboard\/documents\/\$\{d\.id\}/);
    expect(documentsLanding).toContain('code={d.code}');
  });
  it('marca el DATA-GAP de tiempo de aprobación con «No configurado»', () => {
    expect(documentsLanding).toContain('No configurado');
  });
  it('no renderiza UUID crudo', () => {
    expect(UUID_RE.test(documentsLanding)).toBe(false);
  });
});

describe('E. Landing de Registros — resumen primero', () => {
  it('usa primitivas de Fase 1 (métricas + distribución)', () => {
    expect(recordsLanding).toContain('MetricCard');
    expect(recordsLanding).toContain('DistributionBar');
    expect(recordsLanding).toContain('ui-metric-grid');
  });
  it('tarjetas enlazan a listas filtradas (pendientes/cerrados/borradores)', () => {
    expect(recordsLanding).toContain('/dashboard/records/list?filter=submitted');
    expect(recordsLanding).toContain('/dashboard/records/list?filter=closed');
    expect(recordsLanding).toContain('/dashboard/records/list?filter=draft');
  });
  it('actividad reciente muestra folio clickeable hacia el registro', () => {
    expect(recordsLanding).toMatch(/\/dashboard\/records\/\$\{r\.id\}/);
    expect(recordsLanding).toContain('code={r.recordNumber}');
  });
  it('marca el DATA-GAP «a tiempo» como «No configurado» (sin inventar)', () => {
    expect(recordsLanding).toContain('A tiempo');
    expect(recordsLanding).toContain('No configurado');
    expect(recordsLanding).toContain('RECORDS-ONTIME-METRIC');
  });
  it('tiene estado vacío honesto', () => {
    expect(recordsLanding).toContain('EmptyState');
    expect(recordsLanding).toContain('Aún no hay registros');
  });
  it('no renderiza UUID crudo', () => {
    expect(UUID_RE.test(recordsLanding)).toBe(false);
  });
});

describe('F. Registros — segunda capa (listado filtrable)', () => {
  it('la ruta /records/list normaliza ?filter= y ?source= reales', () => {
    expect(recordsList).toContain('parseFilter');
    expect(recordsList).toContain('RECORD_SOURCE_GROUPS');
    expect(recordsList).toContain('initialFilter');
    expect(recordsList).toContain('initialSource');
  });
  it('el índice aplica filtro de origen y ofrece quitarlo', () => {
    expect(recordsIndex).toContain('resolveSourceGroup');
    expect(recordsIndex).toContain('Quitar filtro');
    expect(recordsIndex).toContain('/dashboard/records/list');
  });
});

describe('G. Landing de Programas — resumen primero + cross-nav', () => {
  it('usa primitivas de Fase 1 (métricas + distribución)', () => {
    expect(programsLanding).toContain('MetricCard');
    expect(programsLanding).toContain('DistributionBar');
    expect(programsLanding).toContain('ui-metric-grid');
  });
  it('muestra las métricas de ocurrencias en español', () => {
    expect(programsLanding).toContain('Cumplimiento');
    expect(programsLanding).toContain('Vencidas');
    expect(programsLanding).toContain('Próximas');
    expect(programsLanding).toContain('Ejecutadas');
  });
  it('cross-nav: ocurrencia → auditoría (si existe) o programa; folio clickeable', () => {
    expect(programsLanding).toMatch(/\/dashboard\/audits\/\$\{i\.auditId\}/);
    expect(programsLanding).toMatch(/\/dashboard\/audits\/programs\/\$\{i\.programId\}/);
    expect(programsLanding).toContain('code={i.programFolio}');
  });
  it('conserva la tabla como SEGUNDA capa', () => {
    expect(programsLanding).toContain('Todos los programas');
    expect(programsLanding).toContain('<table');
  });
  it('no renderiza UUID crudo', () => {
    expect(UUID_RE.test(programsLanding)).toBe(false);
  });
});

describe('H. Skeletons de carga conectados (loading.tsx)', () => {
  it('cada landing tiene su loading.tsx', () => {
    expect(exists(`${base}/documents/loading.tsx`)).toBe(true);
    expect(exists(`${base}/records/loading.tsx`)).toBe(true);
    expect(exists(`${base}/audits/programs/loading.tsx`)).toBe(true);
  });
});

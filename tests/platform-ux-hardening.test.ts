/**
 * PLATFORM-UX-REDESIGN Fase 5 — HARDENING GLOBAL. Contratos de baseline estable:
 * - toda SEGUNDA capa (`/list`, `documents/master`) tiene skeleton de carga coherente;
 * - el skeleton de listado es un primitivo COMPARTIDO (sin duplicar por módulo);
 * - GUARDA DE REGRESIÓN de deep-links: ningún enlace apunta a una landing «resumen primero»
 *   con query param (los filtros viven en la segunda capa `/list`), que es el bug cerrado en
 *   Fase 3 (Tareas) y Fase 4 (Proyectos);
 * - el buscador global incluye la nueva ruta «Mi trabajo» (fuente real = NAV_ITEMS).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(resolve(here, rel), 'utf8');
const exists = (rel: string) => existsSync(resolve(here, rel));
const dash = resolve(here, '../src/app/dashboard');

function allTsx(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...allTsx(p));
    else if (entry.name.endsWith('.tsx')) out.push(p);
  }
  return out;
}

const SECOND_LAYERS = [
  'projects/list',
  'tasks/list',
  'capa/list',
  'haccp/list',
  'records/list',
  'documents/master',
];

describe('A. Skeletons de segunda capa (coherencia con la landing)', () => {
  it('cada listado /list (y documents/master) tiene loading.tsx', () => {
    for (const r of SECOND_LAYERS) {
      expect(exists(`../src/app/dashboard/${r}/loading.tsx`)).toBe(true);
    }
  });
  it('usan el primitivo COMPARTIDO ListPageSkeleton (sin duplicar por módulo)', () => {
    const kit = read('../src/app/dashboard/_components/ui-kit.tsx');
    expect(kit).toContain('export function ListPageSkeleton');
    for (const r of SECOND_LAYERS) {
      expect(read(`../src/app/dashboard/${r}/loading.tsx`)).toContain('ListPageSkeleton');
    }
  });
});

describe('B. Guarda de regresión de deep-links (landings resumen-primero ignoran ?query)', () => {
  it('ningún .tsx enlaza a capa/tasks/haccp/projects landing con query param', () => {
    // El filtro vive en la segunda capa /list; un ?query sobre la landing sería dead navigation.
    const bad = /\/dashboard\/(capa|tasks|haccp|projects)\?[a-z]/i;
    const offenders = allTsx(dash)
      .filter((f) => bad.test(readFileSync(f, 'utf8')))
      .map((f) => f.replace(dash, 'dashboard'));
    expect(offenders).toEqual([]);
  });
  it('los enlaces contextuales usan la segunda capa filtrada', () => {
    const dashboard = read('../src/app/dashboard/page.tsx');
    expect(dashboard).toContain('/dashboard/tasks/list?tab=overdue');
    expect(dashboard).toContain('/dashboard/projects/list?status=active');
    expect(dashboard).toContain('/dashboard/projects/list?risk=1');
  });
});

describe('C. Buscador global incluye la nueva ruta Mi trabajo', () => {
  it('NAV_ITEMS (fuente real del buscador) contiene Mi trabajo', () => {
    const nav = read('../src/app/dashboard/_components/nav-config.tsx');
    expect(nav).toContain("label: 'Mi trabajo'");
    expect(nav).toContain('/dashboard/my-work');
  });
});

/**
 * Baseline de runtime productivo (SEC-001A). Pruebas estáticas (sin runtime) que
 * protegen las correcciones de esta tarea contra regresiones:
 * - ningún formulario con Server Action declara `encType` manual (error de consola
 *   de React: React elige el encoding automáticamente para acciones de servidor);
 * - el contrato de arranque productivo existe (`build`/`start`);
 * - existen los límites de error (UX segura en producción);
 * - ninguna variable `NEXT_PUBLIC_*` sugiere contener un secreto.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry)) out.push(full);
  }
  return out;
}

describe('SEC-001A — baseline productivo', () => {
  const files = walk(SRC);

  it('ningún archivo declara encType manual en un <form> (evita error de consola)', () => {
    const offenders = files.filter((f) => /\bencType\b/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('package.json define el contrato de arranque productivo (next build / next start)', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.build).toBe('next build');
    expect(pkg.scripts.start).toBe('next start');
  });

  it('existen los límites de error para una UX segura en producción', () => {
    expect(existsSync(join(SRC, 'app', 'error.tsx'))).toBe(true);
    expect(existsSync(join(SRC, 'app', 'global-error.tsx'))).toBe(true);
  });

  it('ninguna variable NEXT_PUBLIC_* sugiere contener un secreto', () => {
    const SECRET_HINTS = /(SECRET|PASSWORD|PRIVATE|TOKEN|API_KEY|DATABASE_URL|SESSION)/i;
    const names = new Set<string>();
    for (const f of files) {
      const content = readFileSync(f, 'utf8');
      for (const m of content.matchAll(/NEXT_PUBLIC_[A-Z0-9_]+/g)) names.add(m[0]);
    }
    const risky = [...names].filter((n) => SECRET_HINTS.test(n.replace(/^NEXT_PUBLIC_/, '')));
    expect(risky).toEqual([]);
  });
});

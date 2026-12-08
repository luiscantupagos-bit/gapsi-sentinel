/**
 * AUDIT-008 — Vista de transición (UI / source test, §41).
 *
 * Entorno node (sin jsdom): se valida por (a) importación de los mapas de etiquetas
 * en español y su completitud frente a la taxonomía del contrato, y (b) aserciones
 * de fuente sobre el componente y la página: tarjetas resumen, filtros, columnas,
 * confianza, SIN enlaces muertos a requisitos, SIN UUID visibles y SÓLO lectura.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  CHANGE_TYPE_LABEL,
  CONFIDENCE_LABEL,
  IMPACT_LABEL,
} from '@/app/dashboard/frameworks/[frameworkId]/transition/_components/FrameworkTransitionView';
import {
  TRANSITION_CHANGE_TYPES,
  TRANSITION_CONFIDENCE,
  TRANSITION_IMPACTS,
} from '@/features/audit-engine';

const here = dirname(fileURLToPath(import.meta.url));
const view = readFileSync(
  resolve(
    here,
    '../src/app/dashboard/frameworks/[frameworkId]/transition/_components/FrameworkTransitionView.tsx',
  ),
  'utf8',
);
const page = readFileSync(
  resolve(here, '../src/app/dashboard/frameworks/[frameworkId]/transition/page.tsx'),
  'utf8',
);

describe('AUDIT-008 · etiquetas en español completas (§41)', () => {
  it('cubre toda la taxonomía del contrato sin huecos', () => {
    for (const k of TRANSITION_CHANGE_TYPES) expect(CHANGE_TYPE_LABEL[k]).toBeTruthy();
    for (const k of TRANSITION_IMPACTS) expect(IMPACT_LABEL[k]).toBeTruthy();
    for (const k of TRANSITION_CONFIDENCE) expect(CONFIDENCE_LABEL[k]).toBeTruthy();
  });
  it('separa confianza Confirmado / Reportado / No verificado (§7)', () => {
    expect(CONFIDENCE_LABEL.confirmed).toBe('Confirmado');
    expect(CONFIDENCE_LABEL.reviewed).toBe('Reportado');
    expect(CONFIDENCE_LABEL.draft).toBe('No verificado');
  });
  it('usa español y no deja claves crudas en las etiquetas', () => {
    expect(CHANGE_TYPE_LABEL.added).toBe('Agregado');
    expect(CHANGE_TYPE_LABEL.removed).toBe('Eliminado');
    expect(CHANGE_TYPE_LABEL.split).toBe('Dividido');
    expect(CHANGE_TYPE_LABEL.merged).toBe('Fusionado');
    expect(CHANGE_TYPE_LABEL.renumbered).toBe('Renumerado');
  });
});

describe('AUDIT-008 · fuente de la vista (§25/§26/§27/§41)', () => {
  it('reutiliza el motor del audit-engine (no implementa un diff paralelo)', () => {
    expect(view).toContain("from '@/features/audit-engine'");
    expect(view).not.toContain('Iso9001');
  });
  it('renderiza tarjetas resumen (unchanged/modified/added/removed/sin mapear)', () => {
    expect(view).toContain('Sin cambios');
    expect(view).toContain('Modificados');
    expect(view).toContain('Agregados');
    expect(view).toContain('Eliminados');
    expect(view).toContain('Sin mapear (origen)');
  });
  it('expone filtros: tipo de cambio, impacto, confianza, cobertura, capítulo y texto', () => {
    expect(view).toContain('Tipo de cambio');
    expect(view).toContain('Impacto');
    expect(view).toContain('Confianza');
    expect(view).toContain('Cobertura');
    expect(view).toContain('Capítulo');
    expect(view).toContain('type="search"');
  });
  it('tabla con columnas Origen/Destino/Cambio/Descripción/Impacto/Confianza/Acción', () => {
    for (const col of [
      'Origen',
      'Destino',
      'Cambio',
      'Descripción',
      'Impacto',
      'Confianza',
      'Acción recomendada',
    ]) {
      expect(view).toContain(col);
    }
  });
  it('NO genera enlaces muertos a requisitos (no hay ruta de detalle aún)', () => {
    // Las celdas de requisito son texto plano (ft-code/ft-title), sin <a>/<Link>.
    expect(view).not.toContain('<a href');
    expect(view).toContain('ft-code');
  });
  it('muestra etiquetas de versión, no UUID crudos, en el encabezado y filas', () => {
    expect(view).toContain('versionLabel');
    // El id sólo se usa como value del <option> y en la URL de comparación.
    expect(view).toContain('value={v.id}');
  });
});

describe('AUDIT-008 · página servidor (tenancy / sólo lectura)', () => {
  it('convierte marco/versión ajena en 404 y valida par inválido', () => {
    expect(page).toContain('FrameworkTransitionNotFoundError');
    expect(page).toContain('InvalidVersionPairError');
    expect(page).toContain('notFound()');
  });
  it('no realiza mutaciones (sólo lecturas get/list)', () => {
    expect(page).toContain('getFrameworkTransition');
    expect(page).toContain('listFrameworkVersions');
    expect(page).not.toContain('create');
    expect(page).not.toContain('update');
  });
});

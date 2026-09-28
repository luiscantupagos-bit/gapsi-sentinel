/**
 * HACCP-007 — aserciones de fuente de la ruta del reporte, el CTA del workspace y el orden de los
 * 12 pasos en el renderer. Sin UUID crudos, en español, motor de páginas reutilizado.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(resolve(here, rel), 'utf8');
const route = read('../src/app/dashboard/haccp/[planId]/report/page.tsx');
const workspace = read('../src/app/dashboard/haccp/[planId]/_components/HaccpWorkspace.tsx');
const renderer = read('../src/features/haccp/haccp-report.ts');

describe('§2/§68 ruta del reporte', () => {
  it('reutiliza PaginatedDocument + PrintControls y soporta ?version=', () => {
    expect(route).toContain('PaginatedDocument');
    expect(route).toContain('PrintControls');
    expect(route).toContain('searchParams');
    expect(route).toContain('defaultHaccpReportVersionId');
    expect(route).toContain('buildHaccpFormalPlan');
    expect(route).toContain('notFound'); // versión ajena / 404
  });
});

describe('§3 CTA en el workspace', () => {
  it('agrega «Vista previa del Plan HACCP» apuntando a la versión activa', () => {
    expect(workspace).toContain('Vista previa del Plan HACCP');
    expect(workspace).toContain('/report?version=');
  });
});

describe('§(regla metodológica) los 12 pasos presentes en el renderer', () => {
  it('define los 5 preliminares y 7 principios, con el paso 5 propio', () => {
    // El ORDEN de render se verifica sobre la salida en tests/haccp-report.test.ts; aquí sólo
    // se confirma que las 12 secciones existen en la fuente (títulos canónicos).
    const titles = [
      '1. Equipo HACCP',
      '2. Descripción del producto',
      '3. Uso previsto',
      '4. Elaboración del diagrama de flujo',
      '5. Confirmación in situ del diagrama de flujo',
      '6. Análisis de peligros',
      '7. Determinación de PCC',
      '8. Límites críticos y criterios de acción',
      '9. Sistema de monitoreo',
      '10. Acciones correctivas',
      '11. Validación y verificación',
      '12. Registros y documentación',
    ];
    for (const t of titles) expect(renderer).toContain(t);
  });

  it('sólo usa Diagrama de flujo (4.1) + Descripción de etapas (4.2), sin vista de mapa redundante', () => {
    expect(renderer).toContain('4.1 Diagrama de flujo');
    expect(renderer).toContain('4.2 Descripción de las etapas');
    expect(renderer).not.toContain('Mapa de proceso');
    expect(renderer).not.toContain('SIPOC');
  });
});

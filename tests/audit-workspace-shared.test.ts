/**
 * AUDIT-005 — Pruebas de los helpers PUROS del workspace (client-safe,
 * deterministas). El estado se representa por glifo + color (no sólo color), y las
 * fechas se formatean sin locale para evitar desajustes de hidratación.
 */
import { describe, expect, it } from 'vitest';
import {
  RESULT_SEGMENTS,
  fmtDate,
  findingTone,
  resultGlyph,
  resultTone,
} from '@/app/dashboard/audits/[auditId]/execute/_components/workspace-shared';

describe('AUDIT-005 workspace-shared', () => {
  it('mapea cada resultado a un tono semántico', () => {
    expect(resultTone('conforme')).toBe('success');
    expect(resultTone('parcial')).toBe('warning');
    expect(resultTone('evidencia_insuficiente')).toBe('warning');
    expect(resultTone('no_conforme')).toBe('danger');
    expect(resultTone('no_aplica')).toBe('neutral');
    expect(resultTone('no_evaluado')).toBe('info');
    expect(resultTone('verificacion_campo')).toBe('info');
  });

  it('da un glifo distinto por estado (no sólo color)', () => {
    const glyphs = [
      resultGlyph('conforme'),
      resultGlyph('parcial'),
      resultGlyph('no_conforme'),
      resultGlyph('no_aplica'),
      resultGlyph('no_evaluado'),
    ];
    expect(new Set(glyphs).size).toBe(glyphs.length); // todos distintos
    expect(resultGlyph('cualquiera')).toBe('○');
  });

  it('clasifica el tono de los hallazgos según su taxonomía', () => {
    expect(findingTone('major_nc')).toBe('danger');
    expect(findingTone('minor_nc')).toBe('warning');
    expect(findingTone('observation')).toBe('info');
    expect(findingTone('strength')).toBe('success');
    expect(findingTone('insufficient_evidence')).toBe('neutral');
  });

  it('formatea fechas de forma determinista (YYYY-MM-DD) y tolera null', () => {
    expect(fmtDate('2026-05-14T18:30:00.000Z')).toBe('2026-05-14');
    expect(fmtDate('2026-05-14')).toBe('2026-05-14');
    expect(fmtDate(null)).toBeNull();
    expect(fmtDate(undefined)).toBeNull();
  });

  it('expone los 5 resultados primarios del control de evaluación', () => {
    expect(RESULT_SEGMENTS.map((s) => s.code)).toEqual([
      'conforme',
      'parcial',
      'no_conforme',
      'no_aplica',
      'no_evaluado',
    ]);
  });
});

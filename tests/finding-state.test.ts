/**
 * AUDIT-006 — Pruebas PURAS de la máquina de estados y la política de CAPA de
 * hallazgos (sin BD). La política es universal (no codifica ninguna norma).
 */
import { describe, expect, it } from 'vitest';
import {
  CAPA_ELIGIBILITY_LABEL,
  canTransitionFinding,
  capaEligibility,
  isFindingOpen,
  requiresFollowUp,
} from '@/features/audits/finding-state';

describe('capaEligibility', () => {
  it('no conformidades exigen CAPA', () => {
    expect(capaEligibility('major_nc')).toBe('required');
    expect(capaEligibility('minor_nc')).toBe('required');
  });
  it('observación y mejora son opcionales', () => {
    expect(capaEligibility('observation')).toBe('optional');
    expect(capaEligibility('improvement')).toBe('optional');
  });
  it('fortaleza y evidencia insuficiente no son convertibles', () => {
    expect(capaEligibility('strength')).toBe('not_applicable');
    expect(capaEligibility('insufficient_evidence')).toBe('not_applicable');
  });
  it('tiene etiqueta para cada elegibilidad', () => {
    expect(CAPA_ELIGIBILITY_LABEL.required).toBeTruthy();
    expect(CAPA_ELIGIBILITY_LABEL.optional).toBeTruthy();
    expect(CAPA_ELIGIBILITY_LABEL.not_applicable).toBeTruthy();
  });
});

describe('requiresFollowUp / isFindingOpen', () => {
  it('fortaleza no requiere seguimiento; NC sí', () => {
    expect(requiresFollowUp('strength')).toBe(false);
    expect(requiresFollowUp('major_nc')).toBe(true);
  });
  it('eficaz y cerrado no están abiertos', () => {
    expect(isFindingOpen('open')).toBe(true);
    expect(isFindingOpen('capa_open')).toBe(true);
    expect(isFindingOpen('effective')).toBe(false);
    expect(isFindingOpen('closed')).toBe(false);
  });
});

describe('canTransitionFinding', () => {
  it('permite transiciones del ciclo y rechaza saltos inválidos', () => {
    expect(canTransitionFinding('open', 'capa_open')).toBe(true);
    expect(canTransitionFinding('pending_verification', 'effective')).toBe(true);
    expect(canTransitionFinding('closed', 'open')).toBe(false);
    expect(canTransitionFinding('open', 'effective')).toBe(false);
  });
});

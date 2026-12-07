import { describe, expect, it } from 'vitest';
import {
  ScoringConfigError,
  computeAuditScore,
  resolveRiskLevel,
  validateScoringConfig,
  type RequirementEvaluationInput,
  type ScoringConfig,
} from '@/features/audit-engine/scoring';
import { ISO_LIKE_CHECKLIST_SCORING, PASS_FAIL_SCORING } from '@/features/audit-engine/fixtures';

function ev(
  status: string,
  opts?: { weight?: number; isCritical?: boolean; id?: string },
): RequirementEvaluationInput {
  return {
    requirementLogicalId: opts?.id ?? `r-${status}-${Math.random().toString(36).slice(2, 7)}`,
    weight: opts?.weight ?? 1,
    isCritical: opts?.isCritical ?? false,
    status,
  };
}

describe('Scoring — configuración', () => {
  it('valida la config tipo ISO', () => {
    expect(validateScoringConfig(ISO_LIKE_CHECKLIST_SCORING)).toEqual([]);
  });

  it('rechaza fracciones fuera de [0,1]', () => {
    const cfg: ScoringConfig = {
      method: 'weighted_status',
      statuses: { a: { kind: 'scored', fraction: 1.5 } },
    };
    expect(validateScoringConfig(cfg).some((i) => i.includes('fuera de [0,1]'))).toBe(true);
  });

  it('pass_fail exige passThreshold y fracciones 0/1', () => {
    const cfg: ScoringConfig = {
      method: 'pass_fail',
      statuses: { a: { kind: 'scored', fraction: 0.5 } },
    };
    const issues = validateScoringConfig(cfg);
    expect(issues.some((i) => i.includes('passThreshold'))).toBe(true);
    expect(issues.some((i) => i.includes('debe ser 0 o 1'))).toBe(true);
  });

  it('computeAuditScore lanza ante un estado no declarado', () => {
    expect(() => computeAuditScore([ev('desconocido')], ISO_LIKE_CHECKLIST_SCORING)).toThrow(
      ScoringConfigError,
    );
  });
});

describe('Scoring — cumplimiento weighted_status', () => {
  it('conforme=1, parcial=0.5, no_conforme=0', () => {
    const score = computeAuditScore(
      [ev('conforme'), ev('parcial'), ev('no_conforme')],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    // numerador = 1 + 0.5 + 0 = 1.5 ; denominador = 3 → 50 %
    expect(score.numerator).toBe(1.5);
    expect(score.denominator).toBe(3);
    expect(score.compliancePct).toBe(50);
    expect(score.conforming).toBe(1);
    expect(score.partial).toBe(1);
    expect(score.nonConforming).toBe(1);
  });

  it('No aplica se EXCLUYE del denominador', () => {
    const score = computeAuditScore([ev('conforme'), ev('no_aplica')], ISO_LIKE_CHECKLIST_SCORING);
    expect(score.notApplicable).toBe(1);
    expect(score.scoredCount).toBe(1);
    expect(score.denominator).toBe(1);
    expect(score.compliancePct).toBe(100);
  });

  it('No evaluado / evidencia insuficiente quedan PENDIENTES (fuera de cumplimiento)', () => {
    const score = computeAuditScore(
      [ev('conforme'), ev('no_evaluado'), ev('evidencia_insuficiente')],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    expect(score.pending).toBe(2);
    expect(score.scoredCount).toBe(1);
    expect(score.compliancePct).toBe(100); // sólo sobre lo evaluado puntuable
  });

  it('PROGRESO ≠ CUMPLIMIENTO', () => {
    // 1 conforme + 1 no_conforme + 2 pendientes: progreso 50 %, cumplimiento 50 %
    // pero con 3 conforme + 1 pendiente: progreso 75 %, cumplimiento 100 %.
    const a = computeAuditScore(
      [ev('conforme'), ev('no_conforme'), ev('no_evaluado'), ev('no_evaluado')],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    expect(a.progressPct).toBe(50);
    expect(a.compliancePct).toBe(50);

    const b = computeAuditScore(
      [ev('conforme'), ev('conforme'), ev('conforme'), ev('no_evaluado')],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    expect(b.progressPct).toBe(75);
    expect(b.compliancePct).toBe(100);
    expect(b.progressPct).not.toBe(b.compliancePct);
  });

  it('un requisito crítico incumplido eleva el riesgo a high como mínimo', () => {
    const score = computeAuditScore(
      [ev('conforme', { weight: 9 }), ev('no_conforme', { weight: 1, isCritical: true })],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    // cumplimiento 90 % (sería low) pero crítico incumplido → high.
    expect(score.compliancePct).toBe(90);
    expect(score.criticalUnmet).toBe(1);
    expect(score.riskLevel).toBe('high');
  });

  it('pondera por weight', () => {
    const score = computeAuditScore(
      [ev('conforme', { weight: 3 }), ev('no_conforme', { weight: 1 })],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    expect(score.compliancePct).toBe(75); // 3 / 4
  });

  it('sin base puntuable, compliancePct es null', () => {
    const score = computeAuditScore(
      [ev('no_evaluado'), ev('no_aplica')],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    expect(score.compliancePct).toBeNull();
    expect(score.riskLevel).toBeNull();
  });
});

describe('Scoring — estrategias', () => {
  it('pass_fail marca passed según umbral', () => {
    const pass = computeAuditScore(
      [ev('conforme'), ev('conforme'), ev('conforme'), ev('conforme'), ev('no_conforme')],
      PASS_FAIL_SCORING,
    );
    expect(pass.compliancePct).toBe(80);
    expect(pass.passed).toBe(true);

    const fail = computeAuditScore([ev('conforme'), ev('no_conforme')], PASS_FAIL_SCORING);
    expect(fail.compliancePct).toBe(50);
    expect(fail.passed).toBe(false);
  });

  it('points reporta obtenidos/máximos', () => {
    const cfg: ScoringConfig = {
      method: 'points',
      statuses: {
        full: { kind: 'scored', fraction: 1 },
        half: { kind: 'scored', fraction: 0.5 },
        none: { kind: 'scored', fraction: 0 },
      },
    };
    const score = computeAuditScore(
      [ev('full', { weight: 10 }), ev('half', { weight: 10 }), ev('none', { weight: 10 })],
      cfg,
    );
    expect(score.points).toEqual({ obtained: 15, max: 30 });
  });

  it('no_score sólo reporta progreso', () => {
    const cfg: ScoringConfig = {
      method: 'no_score',
      statuses: { done: { kind: 'excluded' }, pending: { kind: 'pending' } },
    };
    const score = computeAuditScore([ev('done'), ev('pending')], cfg);
    expect(score.compliancePct).toBeNull();
    expect(score.progressPct).toBe(50);
  });
});

describe('Scoring — riesgo', () => {
  it('resolveRiskLevel aplica bandas y regla de crítico', () => {
    const bands = { low: 90, moderate: 75, high: 50 };
    expect(resolveRiskLevel(95, 0, bands)).toBe('low');
    expect(resolveRiskLevel(80, 0, bands)).toBe('moderate');
    expect(resolveRiskLevel(60, 0, bands)).toBe('high');
    expect(resolveRiskLevel(40, 0, bands)).toBe('critical');
    expect(resolveRiskLevel(95, 1, bands)).toBe('high');
    expect(resolveRiskLevel(null, 0, bands)).toBeNull();
    expect(resolveRiskLevel(95, 0, undefined)).toBeNull();
  });
});

import { describe, it, expect } from 'vitest';
import {
  computeExecutionScore,
  toEvaluationInputs,
  readScoringConfig,
  ISO_LIKE_CHECKLIST_SCORING,
  ScoringConfigError,
  type ExecutionEvaluationRow,
} from '@/features/audit-engine';

const rows: ExecutionEvaluationRow[] = [
  {
    requirementLogicalId: '5.1',
    sectionCode: '5',
    sectionTitle: 'Liderazgo',
    isCritical: true,
    result: 'conforme',
  },
  {
    requirementLogicalId: '8.1',
    sectionCode: '8',
    sectionTitle: 'Operación',
    isCritical: false,
    result: 'parcial',
  },
  {
    requirementLogicalId: '8.2',
    sectionCode: '8',
    sectionTitle: 'Operación',
    isCritical: false,
    result: 'no_conforme',
  },
  {
    requirementLogicalId: '8.3',
    sectionCode: '8',
    sectionTitle: 'Operación',
    isCritical: false,
    result: 'no_aplica',
  },
  {
    requirementLogicalId: '8.4',
    sectionCode: '8',
    sectionTitle: 'Operación',
    isCritical: false,
    result: 'no_evaluado',
  },
];

describe('toEvaluationInputs', () => {
  it('usa peso 1 por defecto y preserva estado/critico', () => {
    const inputs = toEvaluationInputs(rows);
    expect(inputs).toHaveLength(5);
    expect(inputs.every((i) => i.weight === 1)).toBe(true);
    expect(inputs[0]!.status).toBe('conforme');
    expect(inputs[0]!.isCritical).toBe(true);
  });

  it('respeta un peso explícito positivo', () => {
    const inputs = toEvaluationInputs([{ ...rows[0]!, weight: 3 }]);
    expect(inputs[0]!.weight).toBe(3);
  });
});

describe('computeExecutionScore — weighted_status', () => {
  const result = computeExecutionScore(rows, ISO_LIKE_CHECKLIST_SCORING);

  it('separa progreso de cumplimiento', () => {
    // evaluated = conforme + parcial + no_conforme + no_aplica = 4; pending = 1.
    expect(result.overall.total).toBe(5);
    expect(result.overall.evaluated).toBe(4);
    expect(result.overall.pending).toBe(1);
    expect(result.overall.progressPct).toBe(80);
    // cumplimiento = (1 + 0.5 + 0) / 3 = 50 %.
    expect(result.overall.compliancePct).toBe(50);
    expect(result.overall.notApplicable).toBe(1);
    expect(result.hasCompliance).toBe(true);
  });

  it('cuenta conforme/parcial/no conforme y riesgo', () => {
    expect(result.overall.conforming).toBe(1);
    expect(result.overall.partial).toBe(1);
    expect(result.overall.nonConforming).toBe(1);
    expect(result.overall.criticalUnmet).toBe(0);
    expect(result.overall.riskLevel).toBe('high');
  });

  it('calcula resultados por sección', () => {
    const sec8 = result.sections.find((s) => s.code === '8');
    // sección 8: parcial(0.5) + no_conforme(0) sobre base 2 = 25 %.
    expect(sec8?.score.compliancePct).toBe(25);
    const sec5 = result.sections.find((s) => s.code === '5');
    expect(sec5?.score.compliancePct).toBe(100);
  });

  it('eleva riesgo cuando un requisito crítico está incumplido', () => {
    const criticalFail = computeExecutionScore(
      [{ ...rows[0]!, result: 'no_conforme' }],
      ISO_LIKE_CHECKLIST_SCORING,
    );
    expect(criticalFail.overall.criticalUnmet).toBe(1);
    expect(criticalFail.overall.riskLevel).toBe('critical');
  });

  it('lanza si un resultado usa un estado no declarado en la config', () => {
    expect(() =>
      computeExecutionScore(
        [{ ...rows[0]!, result: 'estado_inexistente' }],
        ISO_LIKE_CHECKLIST_SCORING,
      ),
    ).toThrow(ScoringConfigError);
  });
});

describe('computeExecutionScore — no_score (sin config)', () => {
  const config = readScoringConfig(null);
  const result = computeExecutionScore(rows, config);

  it('devuelve sólo progreso, sin cumplimiento', () => {
    expect(result.method).toBe('no_score');
    expect(result.overall.progressPct).toBe(80);
    expect(result.overall.pending).toBe(1);
    expect(result.overall.notApplicable).toBe(1);
    expect(result.overall.compliancePct).toBeNull();
    expect(result.hasCompliance).toBe(false);
  });

  it('no inventa conformes ni riesgo', () => {
    expect(result.overall.conforming).toBe(0);
    expect(result.overall.riskLevel).toBeNull();
  });
});

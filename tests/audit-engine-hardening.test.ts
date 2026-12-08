/**
 * AUDIT-009 — Contratos de cierre del Audit Engine (puro, §33).
 *
 * Blinda, a nivel puro, las DECISIONES de cierre documentadas en
 * docs/audit-engine/AUDIT-009-CLOSURE.md para que no regresionen:
 *   - Contrato de editabilidad post-compleción (§11): `completed` NO es terminal
 *     (sigue en ejecución hasta `closed`); `closed`/`cancelled` sí lo son.
 *   - Máquina de estados: `under_review→completed` legal (vía de completeAudit),
 *     sin `completed→completed`; `completed→{follow_up,closed}`.
 *   - Scoring una sola fuente: `no_score` → sin cumplimiento (solo progreso);
 *     `no_aplica` excluido del denominador.
 *   - Comparación de versiones: cobertura simétrica (removed fuera del origen,
 *     added fuera del destino); función pura y determinista.
 */
import { describe, expect, it } from 'vitest';
import {
  canTransitionAudit,
  isExecutionStarted,
  isTerminalAudit,
} from '@/features/audits/audit-state';
import {
  computeAuditScore,
  type RequirementEvaluationInput,
} from '@/features/audit-engine/scoring';
import {
  computeExecutionScore,
  type ExecutionEvaluationRow,
} from '@/features/audit-engine/execution';
import { ISO_LIKE_CHECKLIST_SCORING } from '@/features/audit-engine/fixtures';
import { compareFrameworkVersions } from '@/features/audit-engine/version-comparison';

describe('AUDIT-009 · contrato de editabilidad post-compleción (§11)', () => {
  it('`completed` NO es terminal; `closed`/`cancelled` sí lo son', () => {
    // Documenta el contrato ACTUAL: la auditoría permanece editable en `completed`
    // (y `follow_up`) y sólo queda en solo-lectura al `closed`/`cancelled`.
    expect(isTerminalAudit('completed')).toBe(false);
    expect(isTerminalAudit('follow_up')).toBe(false);
    expect(isTerminalAudit('closed')).toBe(true);
    expect(isTerminalAudit('cancelled')).toBe(true);
  });

  it('`completed` cuenta como ejecución iniciada (no se regenera el checklist)', () => {
    expect(isExecutionStarted('completed')).toBe(true);
    expect(isExecutionStarted('closed')).toBe(true);
    expect(isExecutionStarted('draft')).toBe(false);
  });
});

describe('AUDIT-009 · máquina de estados de compleción', () => {
  it('under_review→completed es legal; no hay completed→completed', () => {
    expect(canTransitionAudit('under_review', 'completed')).toBe(true);
    expect(canTransitionAudit('completed', 'completed')).toBe(false);
  });

  it('completed→{follow_up,closed} y follow_up→closed', () => {
    expect(canTransitionAudit('completed', 'follow_up')).toBe(true);
    expect(canTransitionAudit('completed', 'closed')).toBe(true);
    expect(canTransitionAudit('follow_up', 'closed')).toBe(true);
    expect(canTransitionAudit('closed', 'completed')).toBe(false);
  });
});

describe('AUDIT-009 · scoring, una sola fuente de verdad', () => {
  function ev(status: string): RequirementEvaluationInput {
    return {
      requirementLogicalId: `r-${status}-${Math.random()}`,
      weight: 1,
      isCritical: false,
      status,
    };
  }

  it('no_score: progreso sí, cumplimiento null (nunca fabricado)', () => {
    // El motor de ejecución enruta `no_score` a progreso-solo (sin validar estados
    // contra una config de cumplimiento inexistente).
    const row = (result: string): ExecutionEvaluationRow => ({
      requirementLogicalId: `r-${result}-${Math.random()}`,
      sectionCode: null,
      sectionTitle: null,
      isCritical: false,
      result,
    });
    const exec = computeExecutionScore([row('conforme'), row('no_conforme')], {
      method: 'no_score',
      statuses: {},
    });
    expect(exec.method).toBe('no_score');
    expect(exec.hasCompliance).toBe(false);
    expect(exec.overall.compliancePct).toBeNull();
    expect(exec.overall.evaluated).toBe(2);
    expect(exec.overall.progressPct).toBe(100);
  });

  it('no_aplica se excluye del denominador de cumplimiento', () => {
    const score = computeAuditScore([ev('conforme'), ev('no_aplica')], ISO_LIKE_CHECKLIST_SCORING);
    expect(score.notApplicable).toBe(1);
    expect(score.denominator).toBe(1);
    expect(score.compliancePct).toBe(100);
  });
});

describe('AUDIT-009 · comparación de versiones, cobertura simétrica y pura', () => {
  it('removed fuera de la cobertura de origen; added fuera de la de destino', () => {
    const r = (code: string) => ({ code, title: code, sectionCode: null, sectionTitle: null });
    const input = {
      source: { versionLabel: 'A', requirements: [r('1'), r('2')] },
      target: { versionLabel: 'B', requirements: [r('1'), r('3')] },
    };
    const first = compareFrameworkVersions(input);
    // 1 unchanged (1↔1), 2 removed (sólo origen), 3 added (sólo destino).
    expect(first.summary.unchanged).toBe(1);
    expect(first.summary.removed).toBe(1);
    expect(first.summary.added).toBe(1);
    // Cobertura: origen 1/2 = 50 (removed no cubre); destino 1/2 = 50 (added no cubre).
    expect(first.summary.sourceCoveragePct).toBe(50);
    expect(first.summary.targetCoveragePct).toBe(50);
    // Determinista: misma entrada → mismo resumen.
    const second = compareFrameworkVersions(input);
    expect(second.summary).toEqual(first.summary);
  });
});

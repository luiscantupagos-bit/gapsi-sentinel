import { describe, expect, it } from 'vitest';
import {
  ImmutableVersionError,
  MissingExactVersionBindingError,
  assertExactVersionBinding,
  assertVersionEditable,
  canEditVersionContent,
  describeFindingCapaLink,
  findingRequiresCapa,
  isVersionImmutable,
  suggestFindingClassification,
  validateNotApplicable,
} from '@/features/audit-engine/contracts';
import {
  TransitionMappingError,
  parseTransitionMapping,
  validateTransitionMapping,
} from '@/features/audit-engine/transitions';
import {
  checklistItemToEvaluation,
  snapshotToRequirementDefinition,
  templateRequirementToDefinition,
  toScoringInputs,
  type ChecklistItemRow,
  type RequirementSnapshotRow,
} from '@/features/audit-engine/adapters';
import { computeAuditScore } from '@/features/audit-engine/scoring';
import { ISO_LIKE_CHECKLIST_SCORING } from '@/features/audit-engine/fixtures';

describe('Inmutabilidad y binding de versión exacta', () => {
  it('published/archived son inmutables; draft es editable', () => {
    expect(isVersionImmutable('published')).toBe(true);
    expect(isVersionImmutable('archived')).toBe(true);
    expect(isVersionImmutable('draft')).toBe(false);
    expect(canEditVersionContent('draft')).toBe(true);
    expect(() => assertVersionEditable('draft')).not.toThrow();
    expect(() => assertVersionEditable('published')).toThrow(ImmutableVersionError);
  });

  it('exige versión exacta cuando la ejecución ha iniciado', () => {
    expect(() =>
      assertExactVersionBinding({ templateVersionId: null, executionStarted: true }),
    ).toThrow(MissingExactVersionBindingError);
    expect(() =>
      assertExactVersionBinding({ templateVersionId: 'v1', executionStarted: true }),
    ).not.toThrow();
    // Antes de ejecutar, puede no haber binding todavía.
    expect(() =>
      assertExactVersionBinding({ templateVersionId: null, executionStarted: false }),
    ).not.toThrow();
  });
});

describe('Justificación de No aplica', () => {
  it('no exige nada si la política no lo requiere', () => {
    expect(validateNotApplicable({}, { requireJustification: false })).toEqual([]);
  });

  it('exige reason y decidedBy por defecto', () => {
    const issues = validateNotApplicable({}, { requireJustification: true });
    expect(issues.some((i) => i.includes('reason'))).toBe(true);
    expect(issues.some((i) => i.includes('decidedBy'))).toBe(true);
  });

  it('acepta cuando los campos requeridos están presentes', () => {
    expect(
      validateNotApplicable(
        { reason: 'No hay transporte propio', decidedBy: 'auditor-1' },
        { requireJustification: true },
      ),
    ).toEqual([]);
  });
});

describe('Separación evaluación ↔ hallazgo', () => {
  it('sugiere clasificación sin crearla', () => {
    expect(suggestFindingClassification('no_conforme')).toBe('minor_nc');
    expect(suggestFindingClassification('evidencia_insuficiente')).toBe('insufficient_evidence');
    expect(suggestFindingClassification('parcial')).toBe('observation');
    expect(suggestFindingClassification('conforme')).toBeNull();
  });
});

describe('Integración CAPA', () => {
  it('NC mayor/menor requieren CAPA; observación/mejora no', () => {
    expect(findingRequiresCapa('major_nc')).toBe(true);
    expect(findingRequiresCapa('minor_nc')).toBe(true);
    expect(findingRequiresCapa('observation')).toBe(false);
    expect(findingRequiresCapa('improvement')).toBe(false);
  });

  it('describe el enlace al CAPA existente (sourceType audit_nc)', () => {
    const link = describeFindingCapaLink({ findingLogicalRef: 'F-1', capaId: 'capa-9' });
    expect(link).toEqual({
      findingLogicalRef: 'F-1',
      capaId: 'capa-9',
      capaSourceType: 'audit_nc',
      relationType: 'capa',
    });
    expect(describeFindingCapaLink({ findingLogicalRef: 'F-2' }).capaId).toBeNull();
  });
});

describe('Mapeo de transición', () => {
  it('valida un mapeo correcto', () => {
    expect(
      validateTransitionMapping({
        sourceVersionLabel: '2015',
        targetVersionLabel: '2026',
        entries: [
          { changeType: 'added', targetRequirementLogicalId: 'r-new' },
          { changeType: 'removed', sourceRequirementLogicalId: 'r-old' },
          {
            changeType: 'modified',
            sourceRequirementLogicalId: 'a',
            targetRequirementLogicalId: 'b',
          },
        ],
      }),
    ).toEqual([]);
  });

  it('rechaza added con source y removed con target', () => {
    const issues = validateTransitionMapping({
      sourceVersionLabel: '1',
      targetVersionLabel: '2',
      entries: [
        { changeType: 'added', sourceRequirementLogicalId: 'x', targetRequirementLogicalId: 'y' },
        { changeType: 'removed', sourceRequirementLogicalId: 'a', targetRequirementLogicalId: 'b' },
      ],
    });
    expect(issues.some((i) => i.includes('"added" no debe tener source'))).toBe(true);
    expect(issues.some((i) => i.includes('"removed" no debe tener target'))).toBe(true);
  });

  it('rechaza changeType inválido y parsea/lanza', () => {
    expect(
      validateTransitionMapping({
        sourceVersionLabel: '1',
        targetVersionLabel: '2',
        entries: [{ changeType: 'teleported' }],
      }).some((i) => i.includes('changeType inválido')),
    ).toBe(true);
    expect(() => parseTransitionMapping({ entries: [] })).toThrow(TransitionMappingError);
  });
});

describe('Adapters puros', () => {
  const snapshot: RequirementSnapshotRow = {
    id: 'snap-1',
    sectionCode: '5',
    sectionTitle: 'Liderazgo',
    requirementCode: '5.1',
    requirementTitle: 'Compromiso',
    requirementText: 'La dirección demuestra compromiso.',
    isCritical: true,
    criteria: 'Ver actas',
    sequence: 1,
  };

  it('snapshotToRequirementDefinition conserva identidad y criticidad', () => {
    const def = snapshotToRequirementDefinition(snapshot);
    expect(def.logicalId).toBe('snap-1');
    expect(def.code).toBe('5.1');
    expect(def.critical).toBe(true);
    expect(def.auditGuidance).toBe('Ver actas');
  });

  it('templateRequirementToDefinition deja la guía rica como undefined (gap AUDIT-002)', () => {
    const def = templateRequirementToDefinition(
      {
        id: 'r1',
        code: '8.4',
        title: 'Proveedores',
        description: 'resumen',
        isCritical: false,
        position: 2,
      },
      'sec-8',
    );
    expect(def.logicalId).toBe('r1');
    expect(def.summary).toBe('resumen');
    expect(def.expectedEvidence).toBeUndefined();
    expect(def.auditGuidance).toBeUndefined();
  });

  it('checklistItemToEvaluation normaliza fecha', () => {
    const item: ChecklistItemRow = {
      snapshotId: 'snap-1',
      result: 'conforme',
      comment: 'ok',
      updatedBy: 'u1',
      updatedAt: new Date('2027-01-02T03:04:05.000Z'),
    };
    const evaln = checklistItemToEvaluation(item);
    expect(evaln.requirementLogicalId).toBe('snap-1');
    expect(evaln.status).toBe('conforme');
    expect(evaln.evaluatedAt).toBe('2027-01-02T03:04:05.000Z');
  });

  it('toScoringInputs combina snapshots + items y alimenta el motor', () => {
    const snapshots: RequirementSnapshotRow[] = [
      snapshot,
      { ...snapshot, id: 'snap-2', requirementCode: '8.4', isCritical: false },
    ];
    const items: ChecklistItemRow[] = [{ snapshotId: 'snap-1', result: 'conforme' }];
    const inputs = toScoringInputs(snapshots, items);
    expect(inputs).toHaveLength(2);
    // snap-2 sin item → pendiente (no_evaluado).
    expect(inputs.find((i) => i.requirementLogicalId === 'snap-2')!.status).toBe('no_evaluado');
    const score = computeAuditScore(inputs, ISO_LIKE_CHECKLIST_SCORING);
    expect(score.total).toBe(2);
    expect(score.evaluated).toBe(1);
    expect(score.pending).toBe(1);
    expect(score.compliancePct).toBe(100);
  });
});

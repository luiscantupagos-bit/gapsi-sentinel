/**
 * PLATFORM-UX-REDESIGN fase 1 — view-model PURO de indicadores (determinista).
 */
import { describe, expect, it } from 'vitest';
import {
  indicatorStatusTone,
  targetComparator,
  targetCondition,
  seriesAverage,
  periodsWithData,
  trendFavor,
  trendArrow,
  formatValue,
} from '@/features/analytics/indicator-view';

describe('indicatorStatusTone', () => {
  it('mapea los estados del KPI a tonos semánticos', () => {
    expect(indicatorStatusTone('on_target')).toBe('success');
    expect(indicatorStatusTone('warning')).toBe('warning');
    expect(indicatorStatusTone('off_target')).toBe('danger');
    expect(indicatorStatusTone('no_data')).toBe('neutral');
    expect(indicatorStatusTone('???')).toBe('neutral');
  });
});

describe('targetCondition / comparador', () => {
  it('usa ≥ para mayor, ≤ para menor, = para objetivo', () => {
    expect(targetComparator('higher')).toBe('≥');
    expect(targetComparator('lower')).toBe('≤');
    expect(targetComparator('target')).toBe('=');
    expect(targetCondition(90, 'higher', '%')).toBe('≥ 90 %');
    expect(targetCondition(5, 'lower', null)).toBe('≤ 5');
    expect(targetCondition(null, 'lower', '%')).toBeNull();
  });
});

describe('seriesAverage / periodsWithData', () => {
  it('promedia sólo valores no nulos y redondea a 1 decimal', () => {
    const series = [{ value: 2 }, { value: null }, { value: 5 }, { value: 3 }];
    expect(seriesAverage(series)).toBe(3.3);
    expect(periodsWithData(series)).toBe(3);
    expect(seriesAverage([{ value: null }])).toBeNull();
    expect(periodsWithData([{ value: null }])).toBe(0);
  });
});

describe('trendFavor', () => {
  it('favorable cuando la tendencia va hacia donde la meta quiere', () => {
    expect(trendFavor('increasing', 'higher')).toBe('favorable');
    expect(trendFavor('decreasing', 'lower')).toBe('favorable');
    expect(trendFavor('increasing', 'lower')).toBe('adverse');
    expect(trendFavor('decreasing', 'higher')).toBe('adverse');
    expect(trendFavor('stable', 'higher')).toBe('neutral');
    expect(trendFavor('insufficient', 'lower')).toBe('neutral');
    expect(trendFavor('increasing', 'target')).toBe('neutral');
  });
});

describe('trendArrow / formatValue', () => {
  it('flechas y formato de valor', () => {
    expect(trendArrow('increasing')).toBe('↑');
    expect(trendArrow('decreasing')).toBe('↓');
    expect(trendArrow('stable')).toBe('→');
    expect(trendArrow('insufficient')).toBe('·');
    expect(formatValue(92, '%')).toBe('92 %');
    expect(formatValue(3, null)).toBe('3');
    expect(formatValue(null, '%')).toBe('Sin dato');
  });
});

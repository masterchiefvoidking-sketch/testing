import { describe, it, expect } from 'vitest';
import {
  calculateCoverage,
  computeCoveragePercentage,
  createCoverageMetric,
  mergeCoverageReports,
} from '../src/index.js';

describe('createCoverageMetric', () => {
  it('computes percentage from counts', () => {
    const metric = createCoverageMetric(100, 75);
    expect(metric.percentage).toBe(75);
  });

  it('returns 100% when both counts are zero', () => {
    expect(createCoverageMetric(0, 0).percentage).toBe(100);
  });

  it('rejects invalid counts', () => {
    expect(() => createCoverageMetric(-1, 0)).toThrow('non-negative');
    expect(() => createCoverageMetric(5, 10)).toThrow('cannot exceed');
  });
});

describe('computeCoveragePercentage', () => {
  it('rounds to two decimal places', () => {
    expect(computeCoveragePercentage(3, 1)).toBe(33.33);
  });
});

describe('calculateCoverage', () => {
  it('builds a full coverage report', () => {
    const report = calculateCoverage({
      statements: { total: 100, covered: 80 },
      branches: { total: 50, covered: 25 },
      functions: { total: 20, covered: 15 },
      lines: { total: 90, covered: 70 },
      files: {
        'src/a.ts': {
          statements: { total: 40, covered: 30 },
          branches: { total: 10, covered: 5 },
          functions: { total: 5, covered: 4 },
          lines: { total: 35, covered: 28 },
        },
      },
      metadata: { tool: 'vitest' },
    });

    expect(report.statements.percentage).toBe(80);
    expect(report.files?.['src/a.ts']?.lines.covered).toBe(28);
    expect(report.metadata).toEqual({ tool: 'vitest' });
  });
});

describe('mergeCoverageReports', () => {
  it('aggregates multiple reports', () => {
    const a = calculateCoverage({ statements: { total: 50, covered: 40 } });
    const b = calculateCoverage({ statements: { total: 50, covered: 30 } });
    const merged = mergeCoverageReports([a, b]);

    expect(merged.statements.total).toBe(100);
    expect(merged.statements.covered).toBe(70);
    expect(merged.statements.percentage).toBe(70);
  });

  it('returns empty report for no inputs', () => {
    const merged = mergeCoverageReports([]);
    expect(merged.statements.total).toBe(0);
    expect(merged.statements.percentage).toBe(100);
  });
});

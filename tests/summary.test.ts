import { describe, it, expect } from 'vitest';
import {
  createTestSuite,
  addTestCase,
  createTestRun,
  recordTestResult,
  summarizeTestRun,
  deriveRunStatus,
} from '../src/index.js';

describe('summarizeTestRun', () => {
  it('aggregates counts by status and type', () => {
    const suite = createTestSuite({ name: 'Suite', id: 'suite-1' });
    const withCases = ['case-1', 'case-2', 'case-3'].reduce(
      (s, id, i) =>
        addTestCase(s, {
          id,
          name: `test ${i}`,
          type: i === 2 ? 'integration' : 'unit',
        }),
      suite,
    );

    let run = createTestRun({ suiteId: 'suite-1' });
    run = recordTestResult(run, { caseId: 'case-1', status: 'passed', durationMs: 5 });
    run = recordTestResult(run, { caseId: 'case-2', status: 'failed', durationMs: 10 });
    run = recordTestResult(run, { caseId: 'case-3', status: 'skipped', durationMs: 2 });

    const summary = summarizeTestRun(run, withCases.cases);

    expect(summary.total).toBe(3);
    expect(summary.passed).toBe(1);
    expect(summary.failed).toBe(1);
    expect(summary.skipped).toBe(1);
    expect(summary.durationMs).toBe(17);
    expect(summary.byType.unit?.total).toBe(2);
    expect(summary.byType.integration?.skipped).toBe(1);
  });
});

describe('deriveRunStatus', () => {
  it('returns planned for empty results', () => {
    expect(deriveRunStatus([])).toBe('planned');
  });

  it('returns running when any result is running', () => {
    expect(
      deriveRunStatus([
        { caseId: 'a', runId: 'r', status: 'passed', failures: [] },
        { caseId: 'b', runId: 'r', status: 'running', failures: [] },
      ]),
    ).toBe('running');
  });

  it('returns failed when any result failed', () => {
    expect(
      deriveRunStatus([
        { caseId: 'a', runId: 'r', status: 'passed', failures: [] },
        { caseId: 'b', runId: 'r', status: 'failed', failures: [] },
      ]),
    ).toBe('failed');
  });
});

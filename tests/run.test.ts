import { describe, it, expect } from 'vitest';
import {
  createTestSuite,
  addTestCase,
  createTestRun,
  startTestRun,
  recordTestResult,
  completeTestRun,
  findTestResult,
  summarizeTestRun,
} from '../src/index.js';

describe('createTestRun', () => {
  it('creates a planned run for a suite', () => {
    const suite = createTestSuite({ name: 'Suite', id: 'suite-1' });
    const run = createTestRun({ suiteId: suite.id });

    expect(run.id).toBeTruthy();
    expect(run.suiteId).toBe('suite-1');
    expect(run.status).toBe('planned');
    expect(run.results).toEqual([]);
  });
});

describe('run lifecycle', () => {
  it('records results and completes with derived status', () => {
    const suite = addTestCase(createTestSuite({ name: 'Suite', id: 'suite-1' }), {
      name: 'passes',
      type: 'unit',
      id: 'case-1',
    });

    let run = createTestRun({ suiteId: suite.id });
    run = startTestRun(run);
    expect(run.status).toBe('running');

    run = recordTestResult(run, {
      caseId: 'case-1',
      status: 'passed',
      durationMs: 12,
    });

    expect(run.results).toHaveLength(1);
    expect(findTestResult(run, 'case-1')?.status).toBe('passed');

    run = completeTestRun(run);
    expect(run.status).toBe('passed');
    expect(run.completedAt).toBeTruthy();
  });

  it('replaces an existing result for the same case', () => {
    let run = createTestRun({ suiteId: 'suite-1' });
    run = recordTestResult(run, { caseId: 'case-1', status: 'failed' });
    run = recordTestResult(run, { caseId: 'case-1', status: 'passed', durationMs: 5 });

    expect(run.results).toHaveLength(1);
    expect(run.results[0]?.status).toBe('passed');
  });

  it('summarizes a completed run', () => {
    const suite = addTestCase(createTestSuite({ name: 'Suite', id: 'suite-1' }), {
      name: 'passes',
      type: 'unit',
      id: 'case-1',
    });

    let run = createTestRun({ suiteId: suite.id });
    run = recordTestResult(run, { caseId: 'case-1', status: 'passed', durationMs: 10 });
    run = completeTestRun(run);

    const summary = summarizeTestRun(run, suite.cases);
    expect(summary.passed).toBe(1);
    expect(summary.failed).toBe(0);
    expect(summary.durationMs).toBe(10);
    expect(summary.byType.unit?.passed).toBe(1);
  });

  it('derives failed status when any result fails', () => {
    let run = createTestRun({ suiteId: 'suite-1' });
    run = recordTestResult(run, { caseId: 'a', status: 'passed' });
    run = recordTestResult(run, {
      caseId: 'b',
      status: 'failed',
      failures: [{ kind: 'assertion', message: 'expected true' }],
    });

    run = completeTestRun(run);
    expect(run.status).toBe('failed');
  });
});

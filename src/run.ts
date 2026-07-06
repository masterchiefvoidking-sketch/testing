import { randomUUID } from 'node:crypto';
import type { Failure, TestResult, TestRun, TestStatus } from './types.js';
import { RUN_STATUS_TRANSITIONS } from './types.js';
import { deriveRunStatus } from './summary.js';

export interface CreateTestRunInput {
  suiteId: string;
  metadata?: Record<string, unknown>;
  id?: string;
}

export interface RecordTestResultInput {
  caseId: string;
  status: TestStatus;
  durationMs?: number;
  failures?: Failure[];
  startedAt?: string;
  completedAt?: string;
  metadata?: Record<string, unknown>;
}

/** Create a new test run for a suite. */
export function createTestRun(input: CreateTestRunInput): TestRun {
  if (!input.suiteId.trim()) {
    throw new Error('Suite id is required');
  }

  return {
    id: input.id ?? randomUUID(),
    suiteId: input.suiteId,
    status: 'planned',
    results: [],
    metadata: input.metadata ? { ...input.metadata } : undefined,
  };
}

/** Start a test run, transitioning it to running. */
export function startTestRun(run: TestRun): TestRun {
  return transitionRunStatus(run, 'running', { startedAt: new Date().toISOString() });
}

/** Complete a test run, deriving final status from results. */
export function completeTestRun(run: TestRun): TestRun {
  const status = deriveRunStatus(run.results);
  return {
    ...run,
    status,
    completedAt: new Date().toISOString(),
  };
}

function transitionRunStatus(
  run: TestRun,
  nextStatus: TestStatus,
  extra?: Partial<TestRun>,
): TestRun {
  const allowed = RUN_STATUS_TRANSITIONS[run.status];
  if (!allowed.includes(nextStatus)) {
    throw new Error(`Invalid run status transition from '${run.status}' to '${nextStatus}'`);
  }
  return { ...run, ...extra, status: nextStatus };
}

/** Record a test result within a run, replacing any prior result for the same case. */
export function recordTestResult(run: TestRun, input: RecordTestResultInput): TestRun {
  if (!input.caseId.trim()) {
    throw new Error('Case id is required');
  }

  const result: TestResult = {
    caseId: input.caseId,
    runId: run.id,
    status: input.status,
    durationMs: input.durationMs,
    failures: input.failures ? input.failures.map((f) => ({ ...f })) : [],
    startedAt: input.startedAt,
    completedAt: input.completedAt ?? new Date().toISOString(),
    metadata: input.metadata ? { ...input.metadata } : undefined,
  };

  const existingIndex = run.results.findIndex((r) => r.caseId === input.caseId);
  const results =
    existingIndex === -1
      ? [...run.results, result]
      : run.results.map((r, i) => (i === existingIndex ? result : r));

  return {
    ...run,
    results,
    status: run.status === 'planned' ? 'running' : run.status,
    startedAt: run.startedAt ?? new Date().toISOString(),
  };
}

/** Find a result within a run by case id. */
export function findTestResult(run: TestRun, caseId: string): TestResult | undefined {
  return run.results.find((r) => r.caseId === caseId);
}

import { randomUUID } from 'node:crypto';
import type { TestCase, TestStatus, TestType } from './types.js';
import { STATUS_TRANSITIONS } from './types.js';

export interface CreateTestCaseInput {
  name: string;
  type: TestType;
  description?: string;
  status?: TestStatus;
  tags?: string[];
  metadata?: Record<string, unknown>;
  id?: string;
}

/** Create a new test case in planned status by default. */
export function createTestCase(input: CreateTestCaseInput): TestCase {
  if (!input.name.trim()) {
    throw new Error('Test case name is required');
  }

  return {
    id: input.id ?? randomUUID(),
    name: input.name.trim(),
    type: input.type,
    description: input.description,
    status: input.status ?? 'planned',
    tags: input.tags ? [...input.tags] : undefined,
    metadata: input.metadata ? { ...input.metadata } : undefined,
  };
}

/** Transition a test case to a new status if the transition is valid. */
export function transitionTestCaseStatus(testCase: TestCase, nextStatus: TestStatus): TestCase {
  const allowed = STATUS_TRANSITIONS[testCase.status];
  if (!allowed.includes(nextStatus)) {
    throw new Error(
      `Invalid status transition from '${testCase.status}' to '${nextStatus}'`,
    );
  }

  return { ...testCase, status: nextStatus };
}

/** Mark a test case as ready for execution. */
export function markTestCaseReady(testCase: TestCase): TestCase {
  return transitionTestCaseStatus(testCase, 'ready');
}

/** Mark a test case as running. */
export function markTestCaseRunning(testCase: TestCase): TestCase {
  return transitionTestCaseStatus(testCase, 'running');
}

/** Mark a test case as passed. */
export function markTestCasePassed(testCase: TestCase): TestCase {
  return transitionTestCaseStatus(testCase, 'passed');
}

/** Mark a test case as failed. */
export function markTestCaseFailed(testCase: TestCase): TestCase {
  return transitionTestCaseStatus(testCase, 'failed');
}

/** Mark a test case as skipped. */
export function markTestCaseSkipped(testCase: TestCase): TestCase {
  return transitionTestCaseStatus(testCase, 'skipped');
}

/** Mark a test case as cancelled. */
export function markTestCaseCancelled(testCase: TestCase): TestCase {
  return transitionTestCaseStatus(testCase, 'cancelled');
}

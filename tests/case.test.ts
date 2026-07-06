import { describe, it, expect } from 'vitest';
import {
  createTestCase,
  markTestCaseReady,
  markTestCaseRunning,
  markTestCasePassed,
  markTestCaseFailed,
  markTestCaseSkipped,
  markTestCaseCancelled,
  transitionTestCaseStatus,
  isValidStatusTransition,
} from '../src/index.js';

describe('createTestCase', () => {
  it('creates a case in planned status', () => {
    const testCase = createTestCase({ name: 'should pass', type: 'unit' });

    expect(testCase.id).toBeTruthy();
    expect(testCase.name).toBe('should pass');
    expect(testCase.type).toBe('unit');
    expect(testCase.status).toBe('planned');
  });

  it('rejects empty names', () => {
    expect(() => createTestCase({ name: '  ', type: 'unit' })).toThrow('name is required');
  });
});

describe('status transitions', () => {
  it('follows the planned -> ready -> running -> passed path', () => {
    let testCase = createTestCase({ name: 'flow', type: 'integration' });

    testCase = markTestCaseReady(testCase);
    expect(testCase.status).toBe('ready');

    testCase = markTestCaseRunning(testCase);
    expect(testCase.status).toBe('running');

    testCase = markTestCasePassed(testCase);
    expect(testCase.status).toBe('passed');
  });

  it('allows skipping from planned', () => {
    const testCase = markTestCaseSkipped(createTestCase({ name: 'skip', type: 'smoke' }));
    expect(testCase.status).toBe('skipped');
  });

  it('allows failing from running', () => {
    let testCase = createTestCase({ name: 'fail', type: 'unit' });
    testCase = markTestCaseReady(testCase);
    testCase = markTestCaseRunning(testCase);
    testCase = markTestCaseFailed(testCase);
    expect(testCase.status).toBe('failed');
  });

  it('allows cancelling from ready', () => {
    let testCase = createTestCase({ name: 'cancel', type: 'unit' });
    testCase = markTestCaseReady(testCase);
    testCase = markTestCaseCancelled(testCase);
    expect(testCase.status).toBe('cancelled');
  });

  it('rejects invalid transitions', () => {
    const testCase = createTestCase({ name: 'bad', type: 'unit' });
    expect(() => transitionTestCaseStatus(testCase, 'passed')).toThrow('Invalid status transition');
  });
});

describe('isValidStatusTransition', () => {
  it('reports valid and invalid transitions', () => {
    expect(isValidStatusTransition('planned', 'ready')).toBe(true);
    expect(isValidStatusTransition('passed', 'failed')).toBe(false);
  });
});

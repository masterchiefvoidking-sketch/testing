import { describe, it, expect } from 'vitest';
import {
  createTestSuite,
  validateTestSuite,
  validateTestResult,
  AdapterRegistry,
  type TestAdapter,
  type TestCase,
  type TestRun,
  type TestSuite,
  type TestResult,
  type CoverageReport,
} from '../src/index.js';

describe('validateTestResult', () => {
  it('accepts a valid passed result', () => {
    const result = validateTestResult({
      caseId: 'case-1',
      runId: 'run-1',
      status: 'passed',
      failures: [],
    });

    expect(result.valid).toBe(true);
  });

  it('requires failures for failed results', () => {
    const result = validateTestResult({
      caseId: 'case-1',
      runId: 'run-1',
      status: 'failed',
      failures: [],
    });

    expect(result.valid).toBe(false);
    expect(result.issues[0]?.path).toBe('failures');
  });

  it('rejects failures on passed results', () => {
    const result = validateTestResult({
      caseId: 'case-1',
      runId: 'run-1',
      status: 'passed',
      failures: [{ kind: 'assertion', message: 'unexpected' }],
    });

    expect(result.valid).toBe(false);
  });
});

describe('validateTestSuite', () => {
  it('rejects invalid suite names', () => {
    const suite = createTestSuite({ name: 'ok' });
    suite.name = '  ';

    expect(validateTestSuite(suite).valid).toBe(false);
  });
});

describe('adapter interfaces', () => {
  it('registers and retrieves adapters', async () => {
    const adapter: TestAdapter = {
      framework: 'custom',
      async discover(_suite: TestSuite): Promise<TestCase[]> {
        return [];
      },
      async execute(_suite: TestSuite, run: TestRun) {
        return { run, results: [] };
      },
      normalizeResult(_raw: unknown, caseId: string, runId: string): TestResult {
        return { caseId, runId, status: 'passed', failures: [] };
      },
      normalizeCoverage(_raw: unknown): CoverageReport {
        return {
          statements: { total: 0, covered: 0, percentage: 100 },
          branches: { total: 0, covered: 0, percentage: 100 },
          functions: { total: 0, covered: 0, percentage: 100 },
          lines: { total: 0, covered: 0, percentage: 100 },
        };
      },
    };

    const registry = new AdapterRegistry();
    registry.register(adapter);

    expect(registry.get('custom')).toBe(adapter);
    expect(registry.list()).toEqual(['custom']);
  });
});

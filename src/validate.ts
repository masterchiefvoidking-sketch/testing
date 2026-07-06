import type { Failure, TestResult, TestSuite, TestStatus, TestType } from './types.js';
import { STATUS_TRANSITIONS } from './types.js';

const TEST_TYPES: TestType[] = [
  'unit',
  'integration',
  'end-to-end',
  'smoke',
  'regression',
  'performance',
  'security',
  'accessibility',
  'manual',
  'verification',
];

const TEST_STATUSES: TestStatus[] = [
  'planned',
  'ready',
  'running',
  'passed',
  'failed',
  'skipped',
  'cancelled',
];

const FAILURE_KINDS = [
  'assertion',
  'runtime',
  'timeout',
  'configuration',
  'environment',
  'infrastructure',
] as const;

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

function issue(path: string, message: string): ValidationIssue {
  return { path, message };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateFailure(failure: Failure, path: string, issues: ValidationIssue[]): void {
  if (!FAILURE_KINDS.includes(failure.kind)) {
    issues.push(issue(`${path}.kind`, `Invalid failure kind: ${String(failure.kind)}`));
  }
  if (!isNonEmptyString(failure.message)) {
    issues.push(issue(`${path}.message`, 'Failure message is required'));
  }
}

/** Validate a test suite structure and its cases. */
export function validateTestSuite(suite: TestSuite): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isNonEmptyString(suite.id)) {
    issues.push(issue('id', 'Suite id is required'));
  }
  if (!isNonEmptyString(suite.name)) {
    issues.push(issue('name', 'Suite name is required'));
  }
  if (!isNonEmptyString(suite.createdAt)) {
    issues.push(issue('createdAt', 'Created timestamp is required'));
  }
  if (!isNonEmptyString(suite.updatedAt)) {
    issues.push(issue('updatedAt', 'Updated timestamp is required'));
  }

  const seenIds = new Set<string>();
  suite.cases.forEach((testCase, index) => {
    const base = `cases[${index}]`;

    if (!isNonEmptyString(testCase.id)) {
      issues.push(issue(`${base}.id`, 'Case id is required'));
    } else if (seenIds.has(testCase.id)) {
      issues.push(issue(`${base}.id`, `Duplicate case id: ${testCase.id}`));
    } else {
      seenIds.add(testCase.id);
    }

    if (!isNonEmptyString(testCase.name)) {
      issues.push(issue(`${base}.name`, 'Case name is required'));
    }

    if (!TEST_TYPES.includes(testCase.type)) {
      issues.push(issue(`${base}.type`, `Invalid test type: ${String(testCase.type)}`));
    }

    if (!TEST_STATUSES.includes(testCase.status)) {
      issues.push(issue(`${base}.status`, `Invalid test status: ${String(testCase.status)}`));
    }
  });

  return { valid: issues.length === 0, issues };
}

/** Validate a test result structure. */
export function validateTestResult(result: TestResult): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isNonEmptyString(result.caseId)) {
    issues.push(issue('caseId', 'Case id is required'));
  }
  if (!isNonEmptyString(result.runId)) {
    issues.push(issue('runId', 'Run id is required'));
  }
  if (!TEST_STATUSES.includes(result.status)) {
    issues.push(issue('status', `Invalid test status: ${String(result.status)}`));
  }

  if (result.status === 'failed' && result.failures.length === 0) {
    issues.push(issue('failures', 'Failed results must include at least one failure'));
  }

  if (result.status === 'passed' && result.failures.length > 0) {
    issues.push(issue('failures', 'Passed results must not include failures'));
  }

  result.failures.forEach((failure, index) => {
    validateFailure(failure, `failures[${index}]`, issues);
  });

  if (result.durationMs !== undefined && result.durationMs < 0) {
    issues.push(issue('durationMs', 'Duration must be non-negative'));
  }

  return { valid: issues.length === 0, issues };
}

/** Check whether a status transition is valid. */
export function isValidStatusTransition(from: TestStatus, to: TestStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}

/** Lifecycle status of a test case or run. */
export type TestStatus =
  | 'planned'
  | 'ready'
  | 'running'
  | 'passed'
  | 'failed'
  | 'skipped'
  | 'cancelled';

/** Classification of what a test verifies. */
export type TestType =
  | 'unit'
  | 'integration'
  | 'end-to-end'
  | 'smoke'
  | 'regression'
  | 'performance'
  | 'security'
  | 'accessibility'
  | 'manual'
  | 'verification';

/** Category of failure encountered during test execution. */
export type FailureKind =
  | 'assertion'
  | 'runtime'
  | 'timeout'
  | 'configuration'
  | 'environment'
  | 'infrastructure';

/** A single assertion that did not hold. */
export interface Assertion {
  expected: unknown;
  actual: unknown;
  message?: string;
  operator?: string;
}

/** Preserved failure information for debugging. */
export interface Failure {
  kind: FailureKind;
  message: string;
  stack?: string;
  assertion?: Assertion;
  /** Raw failure payload from the adapter or runtime. */
  raw?: Record<string, unknown>;
}

/** A single executable test within a suite. */
export interface TestCase {
  id: string;
  name: string;
  type: TestType;
  description?: string;
  status: TestStatus;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

/** A collection of related test cases. */
export interface TestSuite {
  id: string;
  name: string;
  description?: string;
  cases: TestCase[];
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

/** Outcome of executing a single test case within a run. */
export interface TestResult {
  caseId: string;
  runId: string;
  status: TestStatus;
  durationMs?: number;
  failures: Failure[];
  startedAt?: string;
  completedAt?: string;
  metadata?: Record<string, unknown>;
}

/** A single execution of a test suite. */
export interface TestRun {
  id: string;
  suiteId: string;
  status: TestStatus;
  results: TestResult[];
  startedAt?: string;
  completedAt?: string;
  metadata?: Record<string, unknown>;
}

/** Coverage counts for a single dimension. */
export interface CoverageMetric {
  total: number;
  covered: number;
  percentage: number;
}

/** Per-file coverage breakdown. */
export interface FileCoverage {
  statements: CoverageMetric;
  branches: CoverageMetric;
  functions: CoverageMetric;
  lines: CoverageMetric;
}

/** Aggregated coverage across a test run. */
export interface CoverageReport {
  statements: CoverageMetric;
  branches: CoverageMetric;
  functions: CoverageMetric;
  lines: CoverageMetric;
  files?: Record<string, FileCoverage>;
  metadata?: Record<string, unknown>;
}

/** Aggregated statistics for a completed test run. */
export interface TestSummary {
  runId: string;
  suiteId: string;
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  cancelled: number;
  planned: number;
  ready: number;
  running: number;
  durationMs?: number;
  byType: Partial<Record<TestType, { total: number; passed: number; failed: number; skipped: number }>>;
  byStatus: Partial<Record<TestStatus, number>>;
}

/** Terminal statuses that indicate a test case has finished. */
export const TERMINAL_STATUSES: readonly TestStatus[] = [
  'passed',
  'failed',
  'skipped',
  'cancelled',
] as const;

/** Valid status transitions for test cases. */
export const STATUS_TRANSITIONS: Record<TestStatus, readonly TestStatus[]> = {
  planned: ['ready', 'skipped', 'cancelled'],
  ready: ['running', 'skipped', 'cancelled'],
  running: ['passed', 'failed', 'skipped', 'cancelled'],
  passed: [],
  failed: [],
  skipped: [],
  cancelled: [],
};

/** Valid status transitions for test runs (planned may start directly). */
export const RUN_STATUS_TRANSITIONS: Record<TestStatus, readonly TestStatus[]> = {
  planned: ['running', 'ready', 'skipped', 'cancelled'],
  ready: ['running', 'skipped', 'cancelled'],
  running: ['passed', 'failed', 'skipped', 'cancelled'],
  passed: [],
  failed: [],
  skipped: [],
  cancelled: [],
};

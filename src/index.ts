export type {
  AdapterFramework,
  AdapterConfig,
  AdapterExecutionResult,
  TestAdapter,
  VitestAdapter,
  PlaywrightAdapter,
  JestAdapter,
  CypressAdapter,
  MochaAdapter,
  CustomAdapter,
} from './adapter.js';
export { AdapterRegistry } from './adapter.js';

export {
  createTestCase,
  markTestCaseReady,
  markTestCaseRunning,
  markTestCasePassed,
  markTestCaseFailed,
  markTestCaseSkipped,
  markTestCaseCancelled,
  transitionTestCaseStatus,
  type CreateTestCaseInput,
} from './case.js';

export {
  calculateCoverage,
  computeCoveragePercentage,
  createCoverageMetric,
  mergeCoverageReports,
  type CoverageInput,
} from './coverage.js';

export {
  createTestRun,
  startTestRun,
  completeTestRun,
  recordTestResult,
  findTestResult,
  type CreateTestRunInput,
  type RecordTestResultInput,
} from './run.js';

export {
  createTestSuite,
  addTestCase,
  removeTestCase,
  findTestCase,
  type CreateTestSuiteInput,
} from './suite.js';

export { summarizeTestRun, deriveRunStatus } from './summary.js';

export type {
  Assertion,
  CoverageMetric,
  CoverageReport,
  Failure,
  FailureKind,
  FileCoverage,
  TestCase,
  TestResult,
  TestRun,
  TestStatus,
  TestSuite,
  TestSummary,
  TestType,
} from './types.js';
export { RUN_STATUS_TRANSITIONS, STATUS_TRANSITIONS, TERMINAL_STATUSES } from './types.js';

export {
  validateTestSuite,
  validateTestResult,
  isValidStatusTransition,
  type ValidationIssue,
  type ValidationResult,
} from './validate.js';

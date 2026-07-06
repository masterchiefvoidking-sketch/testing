import type {
  CoverageReport,
  TestCase,
  TestResult,
  TestRun,
  TestSuite,
} from './types.js';

/** Supported adapter framework identifiers. */
export type AdapterFramework =
  | 'vitest'
  | 'playwright'
  | 'jest'
  | 'cypress'
  | 'mocha'
  | 'custom';

/** Configuration passed to an adapter at initialization. */
export interface AdapterConfig {
  framework: AdapterFramework;
  options?: Record<string, unknown>;
}

/** Result of executing tests through an adapter. */
export interface AdapterExecutionResult {
  run: TestRun;
  results: TestResult[];
  coverage?: CoverageReport;
  raw?: Record<string, unknown>;
}

/**
 * Framework-agnostic adapter interface.
 * Concrete adapters translate between external test frameworks and the testing model.
 */
export interface TestAdapter {
  readonly framework: AdapterFramework;

  /** Discover test cases from the external framework. */
  discover(suite: TestSuite): Promise<TestCase[]>;

  /** Execute tests and return normalized results. */
  execute(suite: TestSuite, run: TestRun): Promise<AdapterExecutionResult>;

  /** Translate a framework-specific result into the canonical TestResult shape. */
  normalizeResult(raw: unknown, caseId: string, runId: string): TestResult;

  /** Translate framework-specific coverage data into a CoverageReport. */
  normalizeCoverage?(raw: unknown): CoverageReport;
}

/** Marker interface for Vitest-specific adapter implementations. */
export interface VitestAdapter extends TestAdapter {
  readonly framework: 'vitest';
}

/** Marker interface for Playwright-specific adapter implementations. */
export interface PlaywrightAdapter extends TestAdapter {
  readonly framework: 'playwright';
}

/** Marker interface for Jest-specific adapter implementations. */
export interface JestAdapter extends TestAdapter {
  readonly framework: 'jest';
}

/** Marker interface for Cypress-specific adapter implementations. */
export interface CypressAdapter extends TestAdapter {
  readonly framework: 'cypress';
}

/** Marker interface for Mocha-specific adapter implementations. */
export interface MochaAdapter extends TestAdapter {
  readonly framework: 'mocha';
}

/** Marker interface for custom adapter implementations. */
export interface CustomAdapter extends TestAdapter {
  readonly framework: 'custom';
}

/** Registry for managing multiple adapters. */
export class AdapterRegistry {
  private adapters = new Map<AdapterFramework, TestAdapter>();

  register(adapter: TestAdapter): void {
    this.adapters.set(adapter.framework, adapter);
  }

  get(framework: AdapterFramework): TestAdapter | undefined {
    return this.adapters.get(framework);
  }

  list(): AdapterFramework[] {
    return [...this.adapters.keys()];
  }
}

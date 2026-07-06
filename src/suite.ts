import { randomUUID } from 'node:crypto';
import type { TestCase, TestSuite } from './types.js';
import { createTestCase, type CreateTestCaseInput } from './case.js';

export interface CreateTestSuiteInput {
  name: string;
  description?: string;
  cases?: TestCase[];
  metadata?: Record<string, unknown>;
  id?: string;
}

/** Create a new empty test suite. */
export function createTestSuite(input: CreateTestSuiteInput): TestSuite {
  if (!input.name.trim()) {
    throw new Error('Test suite name is required');
  }

  const now = new Date().toISOString();

  return {
    id: input.id ?? randomUUID(),
    name: input.name.trim(),
    description: input.description,
    cases: input.cases ? input.cases.map((c) => ({ ...c })) : [],
    metadata: input.metadata ? { ...input.metadata } : undefined,
    createdAt: now,
    updatedAt: now,
  };
}

function isTestCase(input: CreateTestCaseInput | TestCase): input is TestCase {
  return typeof (input as TestCase).id === 'string' && 'status' in input;
}

/** Add a test case to a suite, returning an updated suite. */
export function addTestCase(
  suite: TestSuite,
  input: CreateTestCaseInput | TestCase,
): TestSuite {
  const testCase: TestCase = isTestCase(input) ? { ...input } : createTestCase(input);

  const duplicate = suite.cases.some((c) => c.id === testCase.id);
  if (duplicate) {
    throw new Error(`Test case with id '${testCase.id}' already exists in suite`);
  }

  return {
    ...suite,
    cases: [...suite.cases, testCase],
    updatedAt: new Date().toISOString(),
  };
}

/** Remove a test case from a suite by id. */
export function removeTestCase(suite: TestSuite, caseId: string): TestSuite {
  const index = suite.cases.findIndex((c) => c.id === caseId);
  if (index === -1) {
    throw new Error(`Test case '${caseId}' not found in suite`);
  }

  const cases = [...suite.cases];
  cases.splice(index, 1);

  return {
    ...suite,
    cases,
    updatedAt: new Date().toISOString(),
  };
}

/** Find a test case within a suite by id. */
export function findTestCase(suite: TestSuite, caseId: string): TestCase | undefined {
  return suite.cases.find((c) => c.id === caseId);
}

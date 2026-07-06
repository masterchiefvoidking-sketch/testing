import type { TestCase, TestResult, TestRun, TestStatus, TestSummary } from './types.js';

function countByStatus(results: TestResult[]): Partial<Record<TestStatus, number>> {
  const counts: Partial<Record<TestStatus, number>> = {};
  for (const result of results) {
    counts[result.status] = (counts[result.status] ?? 0) + 1;
  }
  return counts;
}

function buildByType(
  results: TestResult[],
  cases: TestCase[],
): TestSummary['byType'] {
  const caseMap = new Map(cases.map((c) => [c.id, c]));
  const byType: TestSummary['byType'] = {};

  for (const result of results) {
    const testCase = caseMap.get(result.caseId);
    if (!testCase) continue;

    const type = testCase.type;
    if (!byType[type]) {
      byType[type] = { total: 0, passed: 0, failed: 0, skipped: 0 };
    }

    const entry = byType[type]!;
    entry.total += 1;
    if (result.status === 'passed') entry.passed += 1;
    if (result.status === 'failed') entry.failed += 1;
    if (result.status === 'skipped') entry.skipped += 1;
  }

  return byType;
}

function totalDuration(results: TestResult[]): number | undefined {
  const durations = results
    .map((r) => r.durationMs)
    .filter((d): d is number => d !== undefined);
  if (durations.length === 0) return undefined;
  return durations.reduce((sum, d) => sum + d, 0);
}

/** Generate a summary from a test run and its suite cases. */
export function summarizeTestRun(run: TestRun, cases: TestCase[]): TestSummary {
  const byStatus = countByStatus(run.results);

  return {
    runId: run.id,
    suiteId: run.suiteId,
    total: run.results.length,
    passed: byStatus.passed ?? 0,
    failed: byStatus.failed ?? 0,
    skipped: byStatus.skipped ?? 0,
    cancelled: byStatus.cancelled ?? 0,
    planned: byStatus.planned ?? 0,
    ready: byStatus.ready ?? 0,
    running: byStatus.running ?? 0,
    durationMs: totalDuration(run.results),
    byType: buildByType(run.results, cases),
    byStatus,
  };
}

/** Derive overall run status from individual results. */
export function deriveRunStatus(results: TestResult[]): TestStatus {
  if (results.length === 0) return 'planned';
  if (results.some((r) => r.status === 'running')) return 'running';
  if (results.some((r) => r.status === 'failed')) return 'failed';
  if (results.every((r) => r.status === 'passed')) return 'passed';
  if (results.every((r) => r.status === 'skipped')) return 'skipped';
  if (results.every((r) => r.status === 'cancelled')) return 'cancelled';
  if (results.some((r) => r.status === 'passed')) return 'passed';
  return 'failed';
}

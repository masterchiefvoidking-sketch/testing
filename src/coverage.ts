import type { CoverageMetric, CoverageReport, FileCoverage } from './types.js';

export interface CoverageInput {
  statements?: { total: number; covered: number };
  branches?: { total: number; covered: number };
  functions?: { total: number; covered: number };
  lines?: { total: number; covered: number };
  files?: Record<
    string,
    {
      statements?: { total: number; covered: number };
      branches?: { total: number; covered: number };
      functions?: { total: number; covered: number };
      lines?: { total: number; covered: number };
    }
  >;
  metadata?: Record<string, unknown>;
}

/** Compute percentage from total and covered counts. */
export function computeCoveragePercentage(total: number, covered: number): number {
  if (total === 0) {
    return covered === 0 ? 100 : 0;
  }
  return Math.round((covered / total) * 10000) / 100;
}

/** Build a coverage metric from raw counts. */
export function createCoverageMetric(total: number, covered: number): CoverageMetric {
  if (total < 0 || covered < 0) {
    throw new Error('Coverage counts must be non-negative');
  }
  if (covered > total) {
    throw new Error('Covered count cannot exceed total count');
  }

  return {
    total,
    covered,
    percentage: computeCoveragePercentage(total, covered),
  };
}

function buildFileCoverage(
  input: NonNullable<CoverageInput['files']>[string],
): FileCoverage {
  return {
    statements: createCoverageMetric(input.statements?.total ?? 0, input.statements?.covered ?? 0),
    branches: createCoverageMetric(input.branches?.total ?? 0, input.branches?.covered ?? 0),
    functions: createCoverageMetric(input.functions?.total ?? 0, input.functions?.covered ?? 0),
    lines: createCoverageMetric(input.lines?.total ?? 0, input.lines?.covered ?? 0),
  };
}

/** Calculate a coverage report from raw coverage data. */
export function calculateCoverage(input: CoverageInput): CoverageReport {
  const report: CoverageReport = {
    statements: createCoverageMetric(
      input.statements?.total ?? 0,
      input.statements?.covered ?? 0,
    ),
    branches: createCoverageMetric(
      input.branches?.total ?? 0,
      input.branches?.covered ?? 0,
    ),
    functions: createCoverageMetric(
      input.functions?.total ?? 0,
      input.functions?.covered ?? 0,
    ),
    lines: createCoverageMetric(input.lines?.total ?? 0, input.lines?.covered ?? 0),
    metadata: input.metadata ? { ...input.metadata } : undefined,
  };

  if (input.files) {
    report.files = {};
    for (const [filePath, fileInput] of Object.entries(input.files)) {
      report.files[filePath] = buildFileCoverage(fileInput);
    }
  }

  return report;
}

/** Merge multiple coverage reports into a single aggregate report. */
export function mergeCoverageReports(reports: CoverageReport[]): CoverageReport {
  if (reports.length === 0) {
    return calculateCoverage({});
  }

  const sum = (getter: (r: CoverageReport) => CoverageMetric) => {
    let total = 0;
    let covered = 0;
    for (const report of reports) {
      const metric = getter(report);
      total += metric.total;
      covered += metric.covered;
    }
    return createCoverageMetric(total, covered);
  };

  const merged: CoverageReport = {
    statements: sum((r) => r.statements),
    branches: sum((r) => r.branches),
    functions: sum((r) => r.functions),
    lines: sum((r) => r.lines),
  };

  const fileMap: Record<string, FileCoverage[]> = {};
  for (const report of reports) {
    if (!report.files) continue;
    for (const [path, coverage] of Object.entries(report.files)) {
      if (!fileMap[path]) fileMap[path] = [];
      fileMap[path].push(coverage);
    }
  }

  if (Object.keys(fileMap).length > 0) {
    merged.files = {};
    for (const [path, coverages] of Object.entries(fileMap)) {
      const sumFile = (key: keyof FileCoverage) => {
        let total = 0;
        let covered = 0;
        for (const c of coverages) {
          total += c[key].total;
          covered += c[key].covered;
        }
        return createCoverageMetric(total, covered);
      };
      merged.files[path] = {
        statements: sumFile('statements'),
        branches: sumFile('branches'),
        functions: sumFile('functions'),
        lines: sumFile('lines'),
      };
    }
  }

  return merged;
}

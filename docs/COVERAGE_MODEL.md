# Coverage Model

The testing machine represents code coverage as structured metrics without enforcing thresholds.

## Dimensions

Coverage is measured across four standard dimensions:

| Dimension | Description |
|-----------|-------------|
| **Statements** | Individual executable statements |
| **Branches** | Conditional branches (if/else, switch, ternary) |
| **Functions** | Function and method declarations |
| **Lines** | Source lines (may differ from statements) |

## CoverageMetric

Each dimension is represented as:

```typescript
interface CoverageMetric {
  total: number;      // Total countable items
  covered: number;    // Items executed by tests
  percentage: number; // covered / total × 100, rounded to 2 decimals
}
```

When `total` is 0 and `covered` is 0, percentage is 100 (nothing to cover).

## CoverageReport

```typescript
interface CoverageReport {
  statements: CoverageMetric;
  branches: CoverageMetric;
  functions: CoverageMetric;
  lines: CoverageMetric;
  files?: Record<string, FileCoverage>;  // Per-file breakdown
  metadata?: Record<string, unknown>;    // Tool, version, etc.
}
```

## Building reports

```typescript
const report = calculateCoverage({
  statements: { total: 500, covered: 420 },
  branches: { total: 200, covered: 150 },
  functions: { total: 80, covered: 72 },
  lines: { total: 450, covered: 380 },
  files: {
    'src/auth.ts': {
      statements: { total: 100, covered: 90 },
      branches: { total: 40, covered: 35 },
      functions: { total: 10, covered: 9 },
      lines: { total: 95, covered: 85 },
    },
  },
});
```

## Merging reports

`mergeCoverageReports()` aggregates multiple reports (e.g., from parallel test shards):

```typescript
const merged = mergeCoverageReports([shardA, shardB, shardC]);
```

## Thresholds

**Coverage thresholds are intentionally excluded from this repository.**

Deciding whether 80% statement coverage is acceptable is a **qualification** concern. The testing machine reports what was covered; qualification decides whether that is sufficient.

## Adapter integration

Framework adapters implement `normalizeCoverage()` to translate native coverage output (Istanbul, V8, etc.) into `CoverageReport`. The core model does not depend on any specific coverage tool.

## What coverage does not include

- Uncovered line listings (may appear in `metadata` or `raw` from adapters)
- Diff coverage (coverage of changed lines only)
- Mutation testing scores
- Threshold enforcement or gate logic

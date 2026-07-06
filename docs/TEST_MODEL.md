# Test Model

The testing machine defines a canonical, framework-agnostic representation of tests and their outcomes.

## Entities

### TestSuite

A named collection of related test cases.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `name` | string | Human-readable suite name |
| `description` | string? | Optional description |
| `cases` | TestCase[] | Test cases in this suite |
| `metadata` | object? | Arbitrary metadata |
| `createdAt` | string | ISO 8601 creation timestamp |
| `updatedAt` | string | ISO 8601 last modification timestamp |

### TestCase

A single test definition within a suite.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `name` | string | Test name |
| `type` | TestType | Classification (unit, integration, etc.) |
| `description` | string? | Optional description |
| `status` | TestStatus | Current lifecycle status |
| `tags` | string[]? | Optional tags for filtering |
| `metadata` | object? | Arbitrary metadata |

### TestRun

A single execution of a test suite.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `suiteId` | string | Reference to the suite being run |
| `status` | TestStatus | Overall run status |
| `results` | TestResult[] | Results for each executed case |
| `startedAt` | string? | ISO 8601 start timestamp |
| `completedAt` | string? | ISO 8601 completion timestamp |
| `metadata` | object? | Arbitrary metadata |

### TestResult

The outcome of executing one test case within a run.

| Field | Type | Description |
|-------|------|-------------|
| `caseId` | string | Reference to the test case |
| `runId` | string | Reference to the test run |
| `status` | TestStatus | Final status |
| `durationMs` | number? | Execution duration in milliseconds |
| `failures` | Failure[] | Failure details (empty when passed) |
| `startedAt` | string? | ISO 8601 start timestamp |
| `completedAt` | string? | ISO 8601 completion timestamp |
| `metadata` | object? | Arbitrary metadata |

### TestSummary

Aggregated statistics derived from a completed run.

| Field | Type | Description |
|-------|------|-------------|
| `runId` | string | Reference to the run |
| `suiteId` | string | Reference to the suite |
| `total` | number | Total result count |
| `passed` | number | Passed count |
| `failed` | number | Failed count |
| `skipped` | number | Skipped count |
| `cancelled` | number | Cancelled count |
| `durationMs` | number? | Sum of result durations |
| `byType` | object | Breakdown by test type |
| `byStatus` | object | Breakdown by status |

## Status lifecycle

```
planned → ready → running → passed
                          → failed
                          → skipped
                          → cancelled
```

Terminal statuses (`passed`, `failed`, `skipped`, `cancelled`) cannot transition further.

## Design principles

1. **Immutable updates** — Functions return new objects rather than mutating in place.
2. **Framework independence** — No framework types appear in the core model.
3. **Preserved context** — Failures and metadata carry raw information for debugging.
4. **Local-first** — No server, cloud, or network dependency.

## API functions

| Function | Module | Purpose |
|----------|--------|---------|
| `createTestSuite()` | suite | Create a new suite |
| `addTestCase()` | suite | Add a case to a suite |
| `removeTestCase()` | suite | Remove a case by id |
| `createTestCase()` | case | Create a standalone case |
| `createTestRun()` | run | Create a new run |
| `recordTestResult()` | run | Record a case result |
| `summarizeTestRun()` | summary | Generate run summary |
| `calculateCoverage()` | coverage | Build coverage report |
| `validateTestSuite()` | validate | Validate suite structure |
| `validateTestResult()` | validate | Validate result structure |

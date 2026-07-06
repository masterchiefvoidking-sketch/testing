# Test Execution

This document describes how test runs are created, executed, and summarized.

## Run lifecycle

```
createTestRun()  →  status: planned
       ↓
startTestRun()   →  status: running, startedAt set
       ↓
recordTestResult() × N  →  results accumulate
       ↓
completeTestRun()  →  status derived from results, completedAt set
```

## Status transitions

### Test case transitions

| From | Allowed transitions |
|------|---------------------|
| `planned` | `ready`, `skipped`, `cancelled` |
| `ready` | `running`, `skipped`, `cancelled` |
| `running` | `passed`, `failed`, `skipped`, `cancelled` |
| `passed` | (terminal) |
| `failed` | (terminal) |
| `skipped` | (terminal) |
| `cancelled` | (terminal) |

Helper functions enforce valid transitions:

- `markTestCaseReady()`
- `markTestCaseRunning()`
- `markTestCasePassed()`
- `markTestCaseFailed()`
- `markTestCaseSkipped()`
- `markTestCaseCancelled()`

Invalid transitions throw an error.

### Run status derivation

When `completeTestRun()` is called, the run status is derived from its results:

1. No results → `planned`
2. Any result `running` → `running`
3. Any result `failed` → `failed`
4. All results `passed` → `passed`
5. All results `skipped` → `skipped`
6. All results `cancelled` → `cancelled`
7. Mixed non-failure results → `passed` if any passed, otherwise `failed`

## Recording results

`recordTestResult()` attaches a result to a run:

```typescript
const run = recordTestResult(existingRun, {
  caseId: 'case-1',
  status: 'failed',
  durationMs: 150,
  failures: [{
    kind: 'assertion',
    message: 'Expected 200, received 404',
    assertion: { expected: 200, actual: 404 },
  }],
});
```

Recording a result for a case that already has one **replaces** the prior result.

Failed results should include at least one `Failure`. Passed results must have an empty `failures` array (enforced by `validateTestResult()`).

## Summarization

`summarizeTestRun(run, cases)` produces a `TestSummary`:

- Counts by status (`passed`, `failed`, `skipped`, etc.)
- Breakdown by test type (requires the suite's cases for type lookup)
- Total duration (sum of individual `durationMs` values)

## Execution models

The core library provides the **model** for execution. Actual test execution happens through:

1. **Manual recording** — Call `recordTestResult()` with known outcomes.
2. **Adapters** — Framework adapters execute tests and normalize results (see [ADAPTER_MODEL.md](ADAPTER_MODEL.md)).

The library does not spawn processes, load test files, or invoke framework runners directly.

## What execution does not include

- Parallel execution scheduling
- Retry logic
- Timeout enforcement (timeouts are recorded as failure kind `timeout`)
- Watch mode
- Test file discovery

These concerns belong to adapters, CI, or future engineering tools.

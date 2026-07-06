# testing

The canonical testing machine for the personal digital ecosystem.

**testing** represents, organizes, executes, and summarizes tests using a unified, framework-agnostic model. It is the single source of truth for what was tested, how it ran, and what happened — without coupling to Vitest, Jest, Playwright, Cypress, or any other framework.

## What testing is

- A **local-first** TypeScript library for modeling test suites, cases, runs, results, coverage, and failures
- A **framework-agnostic** contract that future engineering tools can consume consistently
- A **testing execution model** with lifecycle management and status transitions
- An **adapter architecture** where external frameworks plug in as translators, not owners of the model

## What testing is not

| Concern | Owner |
|---------|-------|
| Building software | `build` |
| Qualifying software (pass/fail gates, thresholds) | `qualification` |
| Defining standards | `standards` |
| Deploying software | `deployment` |
| Running CI pipelines | CI infrastructure |
| Being a test framework | Vitest, Jest, Playwright, Cypress, Mocha |

**testing** does not replace test frameworks. Frameworks become **adapters** that translate their native output into the canonical model.

## Testing vs qualification vs standards vs CI

- **Testing** — Execute tests and record what happened. Report coverage metrics without enforcing thresholds.
- **Qualification** — Decide whether software meets quality gates (e.g., 80% coverage required, zero critical failures).
- **Standards** — Define what "good" looks like across the ecosystem.
- **CI** — Orchestrate pipelines that may invoke testing, build, qualification, and deployment in sequence.

testing stops at recording and summarizing. It does not judge whether software ships.

## Core types

| Type | Purpose |
|------|---------|
| `TestSuite` | Collection of related test cases |
| `TestCase` | A single test with type, status, and metadata |
| `TestRun` | One execution of a suite |
| `TestResult` | Outcome of a single case within a run |
| `CoverageReport` | Statements, branches, functions, lines coverage |
| `TestSummary` | Aggregated statistics for a run |
| `Failure` | Preserved failure context (assertion, runtime, timeout, etc.) |

## Quick start

```bash
npm install
npm run build
```

```typescript
import {
  createTestSuite,
  addTestCase,
  createTestRun,
  recordTestResult,
  summarizeTestRun,
  calculateCoverage,
} from '@ecosystem/testing';

const suite = addTestCase(
  createTestSuite({ name: 'Auth Module' }),
  { name: 'validates tokens', type: 'unit' },
);

const testCase = suite.cases[0]!;
const run = createTestRun({ suiteId: suite.id });

const withResult = recordTestResult(run, {
  caseId: testCase.id,
  status: 'passed',
  durationMs: 42,
});

const summary = summarizeTestRun(withResult, suite.cases);
const coverage = calculateCoverage({
  statements: { total: 100, covered: 85 },
  branches: { total: 40, covered: 30 },
  functions: { total: 20, covered: 18 },
  lines: { total: 90, covered: 80 },
});
```

## Adapter philosophy

External test frameworks are **adapters**, not dependencies of the core model. Each adapter implements `TestAdapter`:

- `discover()` — Find test cases in the external framework
- `execute()` — Run tests and return normalized results
- `normalizeResult()` — Translate framework output to `TestResult`
- `normalizeCoverage()` — Translate framework coverage to `CoverageReport`

Supported adapter targets (interfaces defined, implementations deferred):

- Vitest
- Playwright
- Jest
- Cypress
- Mocha
- Custom

See [docs/ADAPTER_MODEL.md](docs/ADAPTER_MODEL.md).

## Relationship to other repositories

**Consumes:** identity, contracts, events, repositories, git, build

**Produces:** TestSuite, TestCase, TestRun, TestResult, CoverageReport, TestSummary

**Future integrations:** qualification, deployment, workbench, engineering

## Documentation

| Document | Description |
|----------|-------------|
| [TEST_MODEL.md](docs/TEST_MODEL.md) | Core data model |
| [TEST_TYPES.md](docs/TEST_TYPES.md) | Test type classifications |
| [TEST_EXECUTION.md](docs/TEST_EXECUTION.md) | Run lifecycle and status transitions |
| [COVERAGE_MODEL.md](docs/COVERAGE_MODEL.md) | Coverage representation |
| [FAILURE_MODEL.md](docs/FAILURE_MODEL.md) | Failure categories and preservation |
| [ADAPTER_MODEL.md](docs/ADAPTER_MODEL.md) | Framework adapter interfaces |
| [NON_GOALS.md](docs/NON_GOALS.md) | Explicit exclusions |
| [DECISIONS.md](docs/DECISIONS.md) | Architecture decisions |

## Current limitations

- No concrete framework adapters (interfaces only)
- No test discovery from filesystem or source code
- No parallel execution orchestration
- No persistent storage (in-memory model only)
- No integration with identity, contracts, events, or git yet
- Coverage thresholds are intentionally excluded (qualification owns gates)

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
npm audit
```

## License

MIT

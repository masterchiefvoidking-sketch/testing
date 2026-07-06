# Adapter Model

External test frameworks integrate with the testing machine through adapters. Adapters translate between framework-native concepts and the canonical model.

## Philosophy

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  Vitest     │────▶│   Adapter    │────▶│  testing model  │
│  Jest       │     │  (translator)│     │  TestSuite      │
│  Playwright │     └──────────────┘     │  TestResult     │
│  Cypress    │                          │  CoverageReport │
│  Mocha      │                          └─────────────────┘
│  Custom     │
└─────────────┘
```

Frameworks are **not** dependencies of the core library. The core defines interfaces; adapters are implemented separately.

## TestAdapter interface

```typescript
interface TestAdapter {
  readonly framework: AdapterFramework;

  discover(suite: TestSuite): Promise<TestCase[]>;
  execute(suite: TestSuite, run: TestRun): Promise<AdapterExecutionResult>;
  normalizeResult(raw: unknown, caseId: string, runId: string): TestResult;
  normalizeCoverage?(raw: unknown): CoverageReport;
}
```

### discover()

Find test cases that belong to a suite. May scan filesystem, read framework config, or query a test registry.

### execute()

Run tests and return normalized results. The adapter is responsible for invoking the framework runner and collecting output.

### normalizeResult()

Translate a single framework-specific test result into `TestResult`. Must preserve failure context in `raw`.

### normalizeCoverage()

Optional. Translate framework coverage output into `CoverageReport`.

## Supported frameworks

| Framework | Interface | Implementation |
|-----------|-----------|----------------|
| Vitest | `VitestAdapter` | Deferred |
| Playwright | `PlaywrightAdapter` | Deferred |
| Jest | `JestAdapter` | Deferred |
| Cypress | `CypressAdapter` | Deferred |
| Mocha | `MochaAdapter` | Deferred |
| Custom | `CustomAdapter` | Deferred |

Marker interfaces (`VitestAdapter`, etc.) extend `TestAdapter` with a fixed `framework` literal for type safety.

## AdapterRegistry

```typescript
const registry = new AdapterRegistry();
registry.register(vitestAdapter);
registry.register(playwrightAdapter);

const adapter = registry.get('vitest');
const frameworks = registry.list();
```

## AdapterExecutionResult

```typescript
interface AdapterExecutionResult {
  run: TestRun;
  results: TestResult[];
  coverage?: CoverageReport;
  raw?: Record<string, unknown>;
}
```

Adapters return both normalized data and optional raw framework output.

## Implementation guidelines

1. **Thin translation** — Adapters map shapes; they do not add business logic.
2. **Preserve raw data** — Always populate `Failure.raw` and `AdapterExecutionResult.raw`.
3. **No threshold logic** — Adapters report coverage; they do not enforce gates.
4. **Framework version isolation** — Adapter packages should pin framework versions independently.
5. **Optional dependencies** — The core `@ecosystem/testing` package has zero framework dependencies.

## Custom adapters

Implement `CustomAdapter` for proprietary, legacy, or domain-specific test runners:

```typescript
const adapter: CustomAdapter = {
  framework: 'custom',
  async discover(suite) { /* ... */ },
  async execute(suite, run) { /* ... */ },
  normalizeResult(raw, caseId, runId) { /* ... */ },
};
```

## What adapters do not do

- Define the test model (the core library does)
- Enforce qualification gates
- Manage CI pipeline orchestration
- Store results persistently

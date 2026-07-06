# Failure Model

The testing machine preserves failure information for debugging without simplifying away useful context.

## Failure kinds

| Kind | Description |
|------|-------------|
| `assertion` | An expected value or condition did not hold |
| `runtime` | An unhandled exception or error during execution |
| `timeout` | Test exceeded its allotted time |
| `configuration` | Invalid or missing test configuration |
| `environment` | Missing dependency, wrong version, unavailable service |
| `infrastructure` | CI runner failure, network outage, disk full |

## Failure structure

```typescript
interface Failure {
  kind: FailureKind;
  message: string;
  stack?: string;
  assertion?: Assertion;
  raw?: Record<string, unknown>;
}
```

### Assertion

When `kind` is `assertion`, the `assertion` field carries structured comparison data:

```typescript
interface Assertion {
  expected: unknown;
  actual: unknown;
  message?: string;
  operator?: string;  // e.g., 'strictEqual', 'deepEqual', 'toBe'
}
```

### Raw payload

The `raw` field preserves the original failure object from the adapter or framework. This is intentionally untyped (`Record<string, unknown>`) so that no debugging context is lost during normalization.

```typescript
{
  kind: 'runtime',
  message: 'Cannot read properties of undefined',
  stack: 'TypeError: Cannot read...\n    at Object.<anonymous>...',
  raw: {
    frameworkError: { /* original Vitest/Jest error object */ },
    filePath: 'src/auth.test.ts',
    line: 42,
  },
}
```

## Validation rules

`validateTestResult()` enforces:

- Failed results must have at least one failure
- Passed results must have zero failures
- Each failure must have a valid `kind` and non-empty `message`

## Design principles

1. **Never discard context** — Adapters should populate `raw` with framework-specific details.
2. **Structured where possible** — Use `assertion` for comparison failures.
3. **Human-readable always** — `message` must be present and meaningful.
4. **No simplification** — Do not collapse multiple errors into one unless they are truly the same failure.

## Examples

### Assertion failure

```typescript
{
  kind: 'assertion',
  message: 'Expected token to be valid',
  assertion: {
    expected: true,
    actual: false,
    operator: 'toBe',
  },
}
```

### Timeout

```typescript
{
  kind: 'timeout',
  message: 'Test exceeded 5000ms timeout',
  raw: { timeoutMs: 5000, elapsedMs: 5012 },
}
```

### Environment failure

```typescript
{
  kind: 'environment',
  message: 'Database connection refused on port 5432',
  raw: { host: 'localhost', port: 5432, errorCode: 'ECONNREFUSED' },
}
```

## What failures do not include

- Automatic retry suggestions
- Failure categorization for ticketing
- Flaky test detection

These are concerns for qualification, workbench, or future engineering tools that consume `Failure` data.

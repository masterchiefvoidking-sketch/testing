# Test Types

The testing machine classifies tests by **type** to enable filtering, reporting, and routing without prescribing how tests are implemented.

## Types

### Unit

Tests a single unit of behavior in isolation. Dependencies are mocked or stubbed. Fast, focused, and numerous.

**Examples:** Function return values, class method behavior, pure logic.

### Integration

Tests interaction between multiple components or modules. May use real dependencies within a bounded scope.

**Examples:** Database queries with a test database, API handler with middleware chain.

### End-to-End (E2E)

Tests complete user flows through the full application stack. Exercises real UI, network, and persistence.

**Examples:** Login flow, checkout process, form submission with validation.

### Smoke

A minimal subset of tests that verify basic system health. Run first to catch catastrophic failures early.

**Examples:** Application starts, health endpoint responds, critical path loads.

### Regression

Tests that reproduce previously fixed bugs to prevent recurrence. Often linked to issue or ticket identifiers.

**Examples:** Bug #1234 reproduction, edge case that caused a production incident.

### Performance

Tests that measure speed, throughput, latency, or resource usage against expectations.

**Examples:** API response time under load, memory usage over time, render performance.

### Security

Tests that verify security properties — authentication, authorization, input validation, injection resistance.

**Examples:** SQL injection attempts, unauthorized access, CSRF protection.

### Accessibility

Tests that verify usability for people with disabilities. May use automated scanners or manual checks.

**Examples:** Screen reader compatibility, color contrast, keyboard navigation.

### Manual

Tests executed by a human without automated assertion. Recorded in the model for traceability.

**Examples:** Exploratory testing, visual review, usability evaluation.

### Verification

Tests that confirm requirements or specifications are met. Often linked to contracts or acceptance criteria.

**Examples:** Contract compliance check, specification conformance, acceptance criteria validation.

## Usage in the model

Test type is set on `TestCase.type` and flows into `TestSummary.byType` for aggregated reporting.

```typescript
addTestCase(suite, { name: 'login flow', type: 'end-to-end' });
addTestCase(suite, { name: 'hash password', type: 'unit' });
addTestCase(suite, { name: 'no SQL injection', type: 'security' });
```

## What test types are not

- **Not execution strategies** — Type does not determine how a test runs.
- **Not quality gates** — Type does not imply pass/fail thresholds.
- **Not framework bindings** — Any framework can produce any test type.

Qualification may use test types to apply different gates (e.g., all security tests must pass), but that logic belongs in the qualification repository.

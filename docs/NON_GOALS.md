# Non-Goals

Explicit boundaries for the testing repository. If a concern is listed here, it belongs elsewhere.

## Not a test framework

testing is not Vitest, Jest, Playwright, Cypress, or Mocha. It does not:

- Provide `describe()`, `it()`, `expect()`, or assertion libraries
- Load or transpile test files
- Manage test runners or watch mode
- Offer mocking or stubbing utilities

Frameworks become adapters that produce the canonical model.

## Not a build tool

testing does not compile, bundle, or transform source code. It may consume build artifacts indirectly through adapters but does not perform builds.

**Owner:** `build`

## Not a qualification system

testing does not:

- Enforce coverage thresholds
- Block releases based on test outcomes
- Define quality gates or SLAs
- Certify software as production-ready

It records and reports. Qualification judges.

**Owner:** `qualification`

## Not a standards body

testing does not define what "good testing" means across the ecosystem. It provides a model; standards define conventions.

**Owner:** `standards`

## Not a deployment tool

testing does not deploy software, manage environments, or orchestrate releases.

**Owner:** `deployment`

## Not CI

testing does not:

- Configure pipelines
- Manage build matrices
- Handle secrets or environment variables for CI
- Integrate with GitHub Actions, GitLab CI, or similar directly

CI may invoke testing as a step, but testing is not CI.

## Not a UI

No dashboard, no web interface, no CLI beyond npm scripts for development. Future workbench tools may provide UI on top of the model.

## Not cloud-dependent

No server, no API, no remote storage, no SaaS integration. Everything runs locally.

## Not a persistence layer

The library operates on in-memory data structures. Long-term storage of test history belongs to repositories or events integration.

## Not a discovery engine

The core library does not scan filesystems or parse source code to find tests. Adapters handle discovery within their framework's conventions.

## Not a flaky test detector

No retry logic, no historical analysis, no quarantine management. These are qualification or workbench concerns.

## Not an identity or contract system

testing does not manage identities, permissions, or API contracts. It will consume those repositories in future integrations.

**Owners:** `identity`, `contracts`

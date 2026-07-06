# Architecture Decisions

## ADR-001: Framework-agnostic core

**Decision:** The core library has zero dependencies on test frameworks.

**Rationale:** testing must remain the canonical model independent of any framework's lifecycle, API changes, or popularity. Frameworks are volatile; the model is stable.

**Consequence:** Adapters are implemented as separate packages that depend on both the core and a specific framework.

## ADR-002: Immutable update pattern

**Decision:** All mutation functions return new objects rather than modifying inputs in place.

**Rationale:** Predictable data flow, easier testing, safe for event sourcing and future integrations with the events repository.

**Consequence:** Slightly more allocation; callers must reassign results.

## ADR-003: Status as explicit enum

**Decision:** Test status is a string union type with defined transitions, not a boolean or numeric code.

**Rationale:** Seven distinct states (`planned`, `ready`, `running`, `passed`, `failed`, `skipped`, `cancelled`) capture the full lifecycle. Explicit transitions prevent invalid state changes.

**Consequence:** Transition helpers and validation logic are required.

## ADR-004: Coverage without thresholds

**Decision:** Coverage reports include metrics but no threshold evaluation.

**Rationale:** Threshold enforcement is a qualification concern. Mixing reporting with gating creates coupling between testing and release decisions.

**Consequence:** Consumers that need gates must use qualification or implement their own checks.

## ADR-005: Raw failure preservation

**Decision:** Failures include an optional `raw` field for untyped framework-specific data.

**Rationale:** Normalization should not discard debugging context. Different frameworks provide different error shapes; forcing them into a rigid schema loses information.

**Consequence:** Consumers must handle `raw` defensively.

## ADR-006: Vitest for self-testing only

**Decision:** Vitest is a dev dependency used to test this repository. It is not a runtime dependency.

**Rationale:** The repository needs a test runner for its own quality bar. Vitest is fast and TypeScript-native. Its presence does not couple the published package to Vitest.

**Consequence:** Consumers of `@ecosystem/testing` do not install Vitest.

## ADR-007: Local-first, no server

**Decision:** No HTTP server, no WebSocket, no cloud API.

**Rationale:** Aligns with the personal digital ecosystem's local-first philosophy. Test data stays on the machine.

**Consequence:** Remote CI integration happens through adapters invoked by CI, not by a testing service.

## ADR-008: TypeScript as implementation language

**Decision:** Implement in TypeScript with strict mode enabled.

**Rationale:** Type safety for the model, consistency with other ecosystem repositories, excellent tooling support.

**Consequence:** Consumers need TypeScript or must use compiled JavaScript from `dist/`.

## ADR-009: Deferred adapter implementations

**Decision:** Define adapter interfaces now; implement concrete adapters later.

**Rationale:** The model must stabilize before adapters are built. Interfaces enable parallel development of adapters without blocking the core.

**Consequence:** No framework can be executed through testing yet without manual result recording.

## ADR-010: ESM module format

**Decision:** Publish as ES modules (`"type": "module"`).

**Rationale:** Modern Node.js default, aligns with ecosystem direction, tree-shakeable.

**Consequence:** CommonJS consumers need dynamic import or a bundler.

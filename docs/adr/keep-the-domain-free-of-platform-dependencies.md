---
date: 2027-01-01
---

# Keep the domain free of platform dependencies

## Status

Proposed.

## Context

Two Workers, a command-line tool, and the browser share rules across runtimes.
The project requires strict Clean Architecture.

## Decision

`packages/domain` holds entities, value objects, and policies and depends on no other package.
`packages/application` holds use cases and ports and depends only on the domain.
`packages/adapters` implements the ports, and each app composes adapters and use cases.
The two inner packages type-check without browser, Workers, or Node types, so they reject `fetch` calls.
Clock and randomness arrive through ports, and lint refuses direct reads.
Failure and absence are return values.
Adapters parse external data with Zod and build domain values through constructors.
No effect framework sits at the center.
Package manifests, TypeScript project references, and dependency-cruiser check the direction.
The packages, gates, and planted-defect tests already exist.

## Alternatives

One package with folder conventions needs less wiring but enforces nothing.

## Consequences

Each app needs explicit wiring across more packages.

## Confirmation

The check command must reject a planted adapter import, `fetch` call, and clock read in the domain.
Reconsider when a rule needs a platform interface that no port can express.

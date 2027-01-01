---
date: 2027-01-01
---

# Generate the route tree instead of versioning it

## Status

Proposed.

## Context

TanStack Start derives `src/routeTree.gen.ts` of the web app from the route files.
The generated file opens with a fixed prose comment, and the generator offers no way to omit it.
The repository's comment policy refuses that comment at commit.
A versioned copy can also drift from the routes.

## Decision

Git ignores the generated file.
The recipe `just routes` resolves the Vite configuration, which writes the file.
The recipes `typecheck`, `lint`, `architecture`, and `unused` depend on `routes`.

## Alternatives

Committing the file with an exemption would let editors resolve the module on a fresh checkout.
The commit gate reads no exemption for generated files.

## Consequences

A fresh checkout has no route tree until a gate or the development server runs.
An editor reports a missing module until then.

## Confirmation

The gate test "every gate that reads the web app writes its route tree first" checks the recipe dependencies.
Another test runs the recipe and reads the generated file.
Reconsider when the generator can omit the comment or the plugin provides route types without a file.

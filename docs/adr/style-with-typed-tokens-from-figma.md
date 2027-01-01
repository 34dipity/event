---
date: 2027-01-01
---

# Style with typed tokens from Figma

## Status

Proposed.

## Context

Colors, type sizes, spacing, and radii must not drift between the Figma design and the code.
The native TypeScript compiler should check styles like other code.

## Decision

Figma variables with light and dark modes export to `design/tokens` in the [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/).
Those files are the source of truth.
A planned generator writes custom properties and a typed contract from them.
At build time, `vanilla-extract` compiles TypeScript styles into static style sheets, so bundles carry no style runtime.

## Alternatives

StyleX offers the same benefits but awaits a stable release.
CSS Modules with a typed contract is the fallback if the compiler blocks a build.

## Consequences

The build needs a compiler and a pinned override to a patched selector parser.
A Vite plugin removes the compiler's external-module entries for the Worker environment.

## Confirmation

The build test `the built page links a style sheet that sets the reading layout` fetches that sheet from the built Worker.
Planned browser tests refuse colors outside the tokens.
Reconsider when StyleX is stable or the compiler blocks a Vite upgrade.

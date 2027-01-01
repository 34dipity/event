---
date: 2027-01-02
---

# Style with typed tokens from Figma

## Status

Proposed.

## Context

Colors, type sizes, spacing, and radii must not drift between the Figma design and the code.
The native TypeScript compiler should check styles like other code.

## Decision

Figma variables and text styles export to `design/tokens` in the [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/).
Those files are the source of truth.
The style sources import them as JSON, and the compiler derives each token name.
At build time, `vanilla-extract` writes one custom property for each token into static style sheets.
No generator and no generated file exist.

## Alternatives

A generator adds a step and a file that can become outdated.
StyleX offers the same benefits but awaits a stable release.
CSS Modules is the fallback if the compiler blocks a build.

## Consequences

The build needs a compiler and a pinned override to a patched selector parser.
A Vite plugin removes the compiler's external-module entries for the Worker environment.
Someone exports a changed design by hand.

## Confirmation

Tests check references, contrast, and equal names in both schemes.
Browser tests refuse a computed color outside the scheme.
Reconsider when StyleX is stable or the compiler blocks a Vite upgrade.

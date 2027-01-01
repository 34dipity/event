---
date: 2027-01-01
---

# Test with the Node test runner

## Status

Proposed.

## Context

The project first chose Vitest.
A local gate requires a failing focused test before each production edit.
It reads the output of `node --test` and has no reader for Vitest.
Node 26 [runs TypeScript with erasable syntax](https://nodejs.org/api/typescript.html) directly.

## Decision

Tests run on the Node test runner with `node:assert`, and fast-check supplies property tests.
Page tests fetch from the Vite development server, which runs the Worker on the `workerd` runtime.
Build tests build the Worker once and fetch from it through Vite's preview server.
Browser tests open the built pages in Chromium, Firefox, and WebKit with the Playwright library and axe.
The project doesn't use Vitest.

## Alternatives

Vitest offers a browser mode for component tests and richer matchers.
It adds a transform layer and a second runner that the gate can't read.

## Consequences

Tests cover components only through pages, never in isolation.
Test files may use only erasable TypeScript syntax.

## Confirmation

The project's check command runs every fast test, and its build check runs the build tests.
The release check adds the browser tests.
Reconsider when a component needs an isolated browser harness that the Playwright library can't provide.

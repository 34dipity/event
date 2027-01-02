---
date: 2027-01-01
---

# Target baseline browsers and require JavaScript

## Status

Proposed.

## Context

Visitors search events inside the browser, and that search needs JavaScript.
The project accepted a recent-browser baseline in exchange for a simpler design.

## Decision

The site requires JavaScript and targets [the default of Vite](https://vite.dev/config/build-options), `baseline-widely-available`.
Vite 8 documents that target as Chrome 111, Edge 111, Firefox 114, and Safari 16.4 or later.
The server renders the first view.
The markup, styles, and scripts for the first view total at most `200 kB` compressed.
Pages load nothing from other origins, so they carry no advertising and no analytics.

## Alternatives

Server-side search with progressive enhancement works without JavaScript.
It needs a search endpoint and a request for every query.

## Consequences

A visitor without JavaScript can read server-rendered pages but can't filter events.

## Confirmation

The build test `the first view transfers at most 200 kB` measures the page of the built Worker.
It counts every style sheet and script that the markup names.
A helper test proves that the measurement counts a preloaded script.
The compiler and a browser test refuse a built-in that a supported browser lacks.
Reconsider when Vite moves its baseline target or the budget no longer holds.

---
date: 2027-01-01
---

# Run one query function on server and browser

## Status

Proposed.

## Context

Visitors filter by date, region, category, and keyword.
The project ruled out a request per keystroke, and the first view needs server-rendered HTML.

## Decision

One pure function handles search and filtering.
[TanStack Start loaders](https://tanstack.com/start/latest/docs/framework/react/guide/execution-model) run it on the server for the first request and in the browser afterward.
Its `CatalogReader` port reads R2 on the server, HTTP in the browser, and files in the command-line tool and tests.
First use of search or a filter loads the visible period and region's shards.
Later typing and filtering cause no request.
A linear scan matches exact substrings after normalizing character width, kana, long-vowel marks, and variant characters.
The URL holds every filter and determines the list.
The project omits TanStack Query.

## Alternatives

A search endpoint keeps the browser light but costs a request per keystroke.

## Consequences

The browser downloads shards, and the approach suits only tens of thousands of records.

## Confirmation

A browser test must reject requests during typing after shards load.
A property test must compare results with a naive matcher.
Reconsider when records exceed tens of thousands.

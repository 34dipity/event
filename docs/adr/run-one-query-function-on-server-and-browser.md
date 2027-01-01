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
[TanStack Start loaders](https://tanstack.com/start/latest/docs/framework/react/guide/execution-model) run it on the server first and in the browser afterward.
Its `CatalogReader` port reads R2 on the server, HTTP in the browser, and files elsewhere.
First use of search or a filter loads the shards on view.
Typing and filtering inside loaded shards cause no request.
A wider period or region fetches only missing shards.
A linear scan matches exact substrings after normalizing width, kana, long-vowel marks, and variant characters.
The URL holds every filter.
The project omits TanStack Query.

## Alternatives

A search endpoint keeps the browser light but costs a request per keystroke.

## Consequences

The browser downloads shards, which suits only tens of thousands of records.

## Confirmation

A browser test must reject requests while typing and filtering inside loaded shards.
It must see only missing shards requested when the period or region widens.
A property test must compare results with a naive matcher.
Reconsider when records exceed tens of thousands.

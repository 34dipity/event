---
date: 2027-01-01
---

# Keep one canonical event record

## Status

Proposed.

## Context

Sources describe events in different shapes.
The site must write [schema.org Event](https://schema.org/Event) data and [iCalendar](https://www.rfc-editor.org/rfc/rfc5545.html) from one record.
A one-evening talk and a three-month exhibition need different time models.

## Decision

One record maps to both formats.
Time is a list of sessions or a run of eight days or more.
A shorter run expands to daily sessions.
An unknown time keeps only the date.
Times use Japan Standard Time.
Each session has its own status, and a changed date keeps the previous start.
Categories use a small fixed vocabulary with a mapping per source.
Every record carries its source, source URL, display basis, attribution, and time checked.
The same input always yields the same opaque identifier, used in `/events/<id>`.

## Alternatives

Storing schema.org data would save one mapping but can't hold the display basis or per-session status.

## Consequences

Each output format needs a mapping, and the vocabulary needs upkeep.

## Confirmation

Property tests must compare date arithmetic with Temporal.
An independent parser must compare the generated iCalendar with the record.
Reconsider when a source needs a recurrence rule that sessions can't express.

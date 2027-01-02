---
date: 2027-01-01
---

# Keep one canonical event record

## Status

Proposed.

## Context

The site must write [schema.org Event](https://schema.org/Event) data and [iCalendar](https://www.rfc-editor.org/rfc/rfc5545.html) from one record.
A one-evening talk and a three-month exhibition need different time models.

## Decision

One record maps to both formats.
Time is a list of sessions or one period.
Lists show a period of up to seven days as daily sessions.
An unknown time keeps only the date.
Times use Japan Standard Time.
A session and a period each have one status, and a period can hold cancelled days.
A changed date keeps the previous start.
Categories use a small fixed vocabulary with a mapping per source.
Every record carries its source, source URL, display basis, attribution, and time checked.
The same input always yields the same opaque identifier for `/events/<id>`.

## Alternatives

Storing schema.org data would save one mapping but can't hold the display basis.

## Consequences

Each output format needs a mapping, and the vocabulary needs upkeep.

## Confirmation

Property tests must compare date arithmetic with Temporal.
An independent parser must compare the generated iCalendar with the record.
Reconsider when a source needs a recurrence rule that sessions can't express.

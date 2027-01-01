---
date: 2027-01-01
---

# Offer feeds instead of a query interface

## Status

Proposed.

## Context

Calendars, feed readers, search engines, and developers want to reuse the listings.
A query interface needs keys, rate limits, and a compatibility promise.

## Decision

Every filter URL has iCalendar and Atom feeds.
Every event has an iCalendar file, and its page embeds schema.org Event data.
The project documents the catalog file format and ships redistributable records as a dataset with attribution.
Calendar entries carry a stable `UID`, a `SEQUENCE` that rises with each change, and `STATUS:CANCELLED` after cancellation.
Calendar feeds add [naming and refresh properties](https://www.rfc-editor.org/rfc/rfc7986.html).
A calendar feed holds at most 500 events that haven't ended, and an Atom feed holds the 100 most recent additions and changes.
Images shown under Copyright Act Article 47-5 stay out of every feed.

## Alternatives

A query interface answers arbitrary questions but costs a Worker invocation per request and needs abuse controls.

## Consequences

Calendar apps choose their own refresh interval, so same-day changes can arrive late.

## Confirmation

An independent parser must compare each iCalendar file with the record.
Reconsider when a consumer needs a query that feeds and catalog files can't express.

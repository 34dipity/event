---
date: 2027-01-01
---

# Merge records on exact keys and review the rest

## Status

Proposed.

## Context

The same event can arrive from more than one source.
A wrong merge hides an event, and a missed merge shows it twice.

## Decision

Records merge automatically only when their normalized official URLs are equal or when their identifiers within one source are equal.
Candidates that merely resemble each other in name, date, and venue go to the re-verification queue, where an agent reviews them.
A file in the repository keeps both verdicts, same and different, so a candidate never comes up twice.
A merged record shows each field from the source with the highest priority.
The page shows any disagreement between sources about the date or venue.

## Alternatives

Merging by a similarity threshold needs less review but makes wrong merges that nobody notices.

## Consequences

Each uncertain candidate costs review work.
Duplicates stay visible until someone reviews them.

## Confirmation

Tests with near-duplicate fixtures must prove that similar records stay apart until a verdict exists.
Reconsider this decision when the queue grows faster than reviews clear it.

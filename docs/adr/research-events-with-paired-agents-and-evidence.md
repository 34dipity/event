---
date: 2027-01-01
---

# Research events with paired agents and evidence

## Status

Proposed.

## Context

Collaborations, pop-up shops, exhibitions, and fan events are scarce in open data.
One person can't research a whole country by hand.

## Decision

Agents research by beat: a genre, discovery route, and region or group of works.
A researcher agent confirms facts on the official page and records its URL, title, date and venue strings, and check time.
A separate verifier rereads the page and compares each field.
Only agreed records become files under `data/events`.
Agents discard the rest with a reason.
`just data-check` validates every file.
Agents skip deny-listed hosts and login pages, submit no forms, record no personal names, and read at most 20 pages per host each round.

## Alternatives

A single pass costs half as much but leaves records unverified.

## Consequences

Rounds cost model usage, and records age until re-verified.

## Confirmation

The main session compares 30 random records with official pages in round one and 20 in each later round.
A mismatch blocks the merge until agents verify the beat again.
Reconsider when a sample check still finds mismatches after a corrected round.

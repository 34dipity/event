---
date: 2027-01-01
---

# Collect events in a scheduled Worker and replay them offline

## Status

Proposed.

## Context

Collection must run on a schedule, but the project keeps schedule triggers out of GitHub Actions.
Debugging a parser requires the exact bytes it read.

## Decision

Only the Worker `apps/ingest` publishes.
Its Cloudflare Workflows start daily and after curated data merges.
They fetch, parse, merge, check quality, build the catalog, and publish.
A private R2 bucket keeps fetched bytes, original images, and suppression records.
The web Worker binds only the public catalog bucket.
A Node command-line tool runs the same use cases on stored bytes without a network.
The quality check examines record-count change, missing required fields, and date validity per source.
A failing source keeps its published records and stops updating, and the coverage page reports it.

## Alternatives

A scheduled GitHub Actions workflow is simpler but breaks that rule and lets continuous integration write the published catalog.

## Consequences

The Workers Paid plan costs $5 a month, and the project operates two Workers and two buckets.

## Confirmation

Replay stored observations and require identical catalog bytes.
Reconsider when usage nears the plan's 500,000 included steps a month.

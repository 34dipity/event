---
date: 2027-01-01
---

# Collect automatically from public open data only

## Status

Proposed.

## Context

Event platforms require consent or registration for their interfaces, and the project excludes consent-gated sources.
Public bodies publish event data under open licences.

## Decision

Automated collection reads only public open data with recorded terms.
Each source in `data/sources` records its terms URL, date checked, basis, attribution, and fetch interval.
The schema check refuses to enable incomplete sources.
The collector and research agents never read `connpass.com`, `doorkeeper.jp`, `techplay.jp`, `peatix.com`, `walkerplus.com`, `tokyoartbeat.com`, `ketto.com`, `circle.ms`, `livepocket.jp`, or their subdomains.
The fetcher follows `robots.txt`, sends a contact URL, and uses conditional requests.
It sends each origin one request at a time, at least five seconds apart, and stops that origin for the run after a 403 or 429.
Fetched data never enters Git, and tests use synthetic fixtures.

## Alternatives

Platform agreements would add most technology meetups but each need consent and upkeep.

## Consequences

Most technology meetups are absent, so the coverage page links to platform searches.

## Confirmation

Tests must prove that the fetcher refuses denied hosts and the schema check refuses sources without a basis.
Reconsider when a platform openly licenses its data.

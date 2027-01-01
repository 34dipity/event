---
date: 2027-01-01
---

# Publish the catalog as immutable files

## Status

Proposed.

## Context

Reads far outnumber writes, records number tens of thousands at most, and one person operates the site.
A database brings migrations, cache invalidation, and an administration surface.

## Decision

The catalog, the published data, lives in Cloudflare R2 as files.
It holds one document per event, monthly shards of at most 200 list rows, and a manifest per version.
An event stands in each month from its first day until its end.
The pointer `catalog/current.json` names the format number and the manifest.
Every other file is immutable, named by its SHA-256 hash, and cached for long.
Publishing writes a version's files, then swaps the pointer with an [atomic conditional write](https://developers.cloudflare.com/r2/reference/consistency/).
A pure function builds each version from the previous version, fetched observations, and curated files.
The project has no database, search interface, cache purge, or administration screen.

## Alternatives

Cloudflare D1 answers arbitrary queries but needs a schema, invalidation, and a request per search.

## Consequences

Every publication recomputes the version, and shards limit queries.

## Confirmation

Replay stored observations offline and require identical catalog bytes.
Require readers to refuse unknown format numbers.
Reconsider when recomputing a version nears a Worker's memory limit.

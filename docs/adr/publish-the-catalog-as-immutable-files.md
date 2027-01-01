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
It holds one document per event, shards of list fields by start month and region, and a manifest per version.
Shards and manifests take their SHA-256 content hash as their name, never change, and carry long cache lifetimes.
Publishing writes a version's files, then swaps the pointer `catalog/current.json` with an [atomic conditional write](https://developers.cloudflare.com/r2/reference/consistency/).
A pure function builds each version from the previous version, fetched observations, and curated files.
A shard stays within 150 KB compressed.
The project has no database, search interface, cache purge, or administration screen.

## Alternatives

Cloudflare D1 answers arbitrary queries but needs a schema, invalidation, and a request per search.

## Consequences

Every publication recomputes the version, and shards limit queries.

## Confirmation

Replay stored observations offline and require identical catalog bytes.
Require readers to refuse unknown manifest format identifiers.
Reconsider when recomputing a version nears a Worker's memory limit.

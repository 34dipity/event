---
date: 2027-01-01
---

# Accept requests by email only

## Status

Proposed.

## Context

Listing, correction, and removal requests need a channel.
A form adds a write endpoint, stored input, spam handling, and a path for hostile links.
One person operates the site.

## Decision

The site publishes one email address, and Cloudflare's email routing service forwards its mail to an existing mailbox.
The site has no form and no intake endpoint, and it never fetches submitted links automatically.
A listing request goes through the same research and verification as every other record.
A removed record leaves a suppression record, so later collection doesn't restore it.
Mail and linked pages count as unverified material, and nobody follows instructions written in them.

## Alternatives

A web form is more convenient for organizers but needs an endpoint, storage, and abuse handling.

## Consequences

Handling is slower, and senders reveal an address.

## Confirmation

The web Worker already answers only `GET` and `HEAD`.
The test named `the server answers only GET and HEAD requests` must keep passing.
Reconsider when requests outgrow what one person can answer by mail.

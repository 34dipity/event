---
date: 2027-01-01
---

# Show images only with a recorded basis

## Status

Proposed.

## Context

Images make listings recognizable, but rights vary per event.
[Agency for Cultural Affairs guidance](https://www.bunka.go.jp/seisaku/chosakuken/hokaisei/h30_hokaisei/pdf/r1406693_17.pdf) says Copyright Act Article 47-5 permits small images in location search results when incidental and minor.
Courts decide, and no lawyer has reviewed this reading.

## Decision

Each image needs a source licence, the right holder's permission, or Article 47-5.
Under Article 47-5, search results and event pages show only the official page's `og:image`.
The site reduces it uncropped to at most 320 pixels per side, names the source, and links to that page.
Feeds, structured data, datasets, and the site's `og:image` exclude it.
The site honors `robots.txt`, `noindex`, `noimageindex`, and `max-image-preview:none`.
One setting hides every Article 47-5 image.
Originals stay private, and the site's origin serves thumbnails.
Other events get a composed cover, never a generated image.

## Alternatives

Omitting images avoids the legal risk but hinders scanning lists.

## Consequences

Images need a pipeline and takedown path, and legal risk remains.

## Confirmation

Fixtures with refusals must produce no image.
A check must refuse thumbnails over 320 pixels.
Reconsider on legal advice or a right holder's objection.

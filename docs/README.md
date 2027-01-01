# Event documentation

Each decision record stays proposed until the project accepts it.

## Content and sources

[List facts and link to the official page](adr/list-facts-and-link-to-the-official-page.md) limits a listing to facts and a link.
[Show images only with a recorded basis](adr/show-images-only-with-a-recorded-basis.md) sets the conditions for showing a thumbnail.
[Collect automatically from public open data only](adr/collect-automatically-from-public-open-data-only.md) names the sources that the collector reads and the hosts that it never reads.
[Research events with paired agents and evidence](adr/research-events-with-paired-agents-and-evidence.md) describes how agents find and verify events that open data lacks.
[Accept requests by email only](adr/accept-requests-by-email-only.md) explains why the site has no form.
[Keep the official lists of areas and public holidays](official-tables.md) names the sources of both lists and says how to build them again.

## Records and reuse

[Keep one canonical event record](adr/keep-one-canonical-event-record.md) defines the record that every output format reads.
[Merge records on exact keys and review the rest](adr/merge-records-on-exact-keys-and-review-the-rest.md) sets the condition for an automatic merge.
[Offer feeds instead of a query interface](adr/offer-feeds-instead-of-a-query-api.md) lists the formats that other programs can read.

## Architecture

[Publish the catalog as immutable files](adr/publish-the-catalog-as-immutable-files.md) explains why the project has no database.
[Run one query function on server and browser](adr/run-one-query-function-on-server-and-browser.md) describes search without a search endpoint.
[Fold texts for the search](search-folding.md) explains how a typed word finds a name that a page prints in another form.
[Keep the domain free of platform dependencies](adr/keep-the-domain-free-of-platform-dependencies.md) defines the layers and the checks on their dependencies.
[Collect events in a scheduled Worker and replay them offline](adr/ingest-on-cloudflare-workflows-and-replay-offline.md) places scheduled collection on Cloudflare.

## Interface and tests

[Target baseline browsers and require JavaScript](adr/target-baseline-browsers-with-javascript.md) sets the supported browsers and the transfer budget.
[Style with typed tokens from Figma](adr/style-with-typed-tokens-from-figma.md) names the token format and the style compiler.
[Test with the Node test runner](adr/test-with-the-node-test-runner.md) explains the choice of test runner.
[Detect every mutant of the packages](adr/detect-every-mutant-of-the-packages.md) describes the check on the tests themselves.
[Generate the route tree instead of versioning it](adr/generate-the-route-tree-instead-of-versioning-it.md) explains why a fresh checkout lacks one generated file.

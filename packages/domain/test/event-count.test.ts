import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { event, listed, once } from "./view-values.ts";

test("eventCount counts each event once for all of its entries", () => {
	ok("eventCount" in domain);
	const count = (...events: domain.Scheduled[]): number =>
		domain.eventCount(events.map((each) => ({ event: each })));
	const fair = event("a", listed(once(20_820), once(20_821)));
	const same = event("a", listed(once(20_820), once(20_821)));
	const market = event("b", listed(once(20_820), once(20_821)));
	strictEqual(count(), 0);
	strictEqual(count(fair, fair, same), 1);
	strictEqual(count(fair, market, fair), 2);
});

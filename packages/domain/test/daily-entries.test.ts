import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, between } from "./schedule-values.ts";
import { event, listed, once } from "./view-values.ts";

test("dailyEntries lists each occurrence whose day lies in the range", () => {
	ok("dailyEntries" in domain);
	const first = once(20_820, { status: "cancelled" });
	const last = once(20_822, { start: at(19), end: at(21) });
	const beyond = [once(20_819), once(20_823)];
	const fair = event("a", listed(...beyond, last, first));
	const shared = { lastDay: undefined, event: fair };
	const off = { rank: "unstated", end: undefined, status: "cancelled" };
	const on = { rank: at(19), end: at(21), status: "scheduled" };
	deepStrictEqual(domain.dailyEntries([fair], between(20_820, 20_822)), [
		{ day: 20_820, ...off, ...shared },
		{ day: 20_822, ...on, ...shared },
	]);
});

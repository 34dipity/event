import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, between, STATUSES } from "./schedule-values.ts";
import { event, listed, once, shown } from "./view-values.ts";

test("changedEntries lists each cancelled or postponed occurrence", () => {
	ok("changedEntries" in domain);
	const starts = [at(10), at(11), at(12), at(13), at(14)];
	const held = STATUSES.map((status, place) =>
		once(20_820, { status, start: starts[place] }),
	);
	const fair = event("a", listed(...held));
	const shared = { day: 20_820, end: undefined, lastDay: undefined };
	deepStrictEqual(domain.changedEntries([fair], between(20_820, 20_820)), [
		{ ...shared, rank: at(11), status: "cancelled", event: fair },
		{ ...shared, rank: at(12), status: "postponed", event: fair },
	]);
});

test("changedEntries lists a cancelled occurrence only inside the range", () => {
	ok("changedEntries" in domain);
	const days = [20_829, 20_830, 20_832, 20_833];
	const held = days.map((on) => once(on, { status: "cancelled" }));
	const fair = event("a", listed(...held));
	const entries = domain.changedEntries([fair], between(20_830, 20_832));
	deepStrictEqual(shown(entries), ["20830 unstated a", "20832 unstated a"]);
});

test("changedEntries orders like the daily view", () => {
	ok("changedEntries" in domain);
	const status = "cancelled";
	const events = [
		event("a", listed(once(20_821, { status }))),
		event("d", listed(once(20_820, { status }))),
		event("f", listed(once(20_820, { status }))),
		event("c", listed(once(20_820, { status }))),
		event("e", listed(once(20_820, { status, start: at(10) }))),
	];
	const entries = domain.changedEntries(events, between(20_820, 20_821));
	deepStrictEqual(shown(entries), [
		"20820 600 e",
		"20820 unstated c",
		"20820 unstated d",
		"20820 unstated f",
		"20821 unstated a",
	]);
});

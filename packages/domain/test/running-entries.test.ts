import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, day, span } from "./schedule-values.ts";
import { event, lasting, listed, once } from "./view-values.ts";

test("runningEntries lists a run that opened before the range", () => {
	ok("runningEntries" in domain);
	const fair = event("a", lasting(span(20_820, 20_827)));
	const entry = { firstDay: 20_820, lastDay: 20_827, event: fair };
	const cases: [first: number, last: number, entries: object[]][] = [
		[20_819, 20_830, []],
		[20_820, 20_820, []],
		[20_821, 20_821, [entry]],
		[20_827, 20_830, [entry]],
		[20_828, 20_830, []],
	];
	for (const [first, last, entries] of cases) {
		const range = between(first, last);
		deepStrictEqual(domain.runningEntries([fair], range), entries);
	}
});

test("runningEntries lists a run from the day after its opening", () => {
	ok("runningEntries" in domain);
	const cancelledDays = [day(20_820)];
	const run = lasting(span(20_820, 20_827, [20_821]), { cancelledDays });
	const fair = event("a", run);
	const entry = { firstDay: 20_822, lastDay: 20_827, event: fair };
	const openedBy = (first: number): readonly object[] =>
		domain.runningEntries([fair], between(first, 20_827));
	deepStrictEqual(openedBy(20_821), []);
	deepStrictEqual(openedBy(20_822), []);
	deepStrictEqual(openedBy(20_823), [entry]);
});

test("runningEntries lists no occurrence and no shorter span", () => {
	ok("runningEntries" in domain);
	const events = [
		event("a", listed(once(20_819), once(20_821))),
		event("b", lasting(span(20_819, 20_825))),
		event("c", lasting(span(20_819, 20_826))),
	];
	const entries = domain.runningEntries(events, between(20_821, 20_822));
	deepStrictEqual(
		entries.map((each) => each.event),
		events.slice(2),
	);
});

import { deepStrictEqual, doesNotReject } from "node:assert/strict";
import { test } from "node:test";

test("a session is scheduled on its day unless the sample states more", async () => {
	const opened = Promise.all([
		import("../src/facts.ts"),
		import("../src/record.ts"),
	]);
	await doesNotReject(opened);
	const [{ at, on }, { session, sessions }] = await opened;
	const evening = { start: at(19), end: at(19, 30) };
	const schedule = sessions(
		session(on(1, 9), {}),
		session(on(1, 10), { ...evening, status: "postponed" }),
	);
	const unstated = { lastEntry: undefined, previous: [] };
	const first = { key: "day-20827", day: 20_827, ...unstated };
	const second = { key: "day-20828", day: 20_828, ...unstated };
	deepStrictEqual(schedule, {
		kind: "dated",
		occurrences: [
			{ ...first, start: undefined, end: undefined, status: "scheduled" },
			{ ...second, start: 1_140, end: 1_170, status: "postponed" },
		],
	});
});

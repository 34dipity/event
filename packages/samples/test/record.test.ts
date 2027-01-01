import { deepStrictEqual, doesNotReject, ok } from "node:assert/strict";
import { test } from "node:test";
import * as facts from "../src/facts.ts";
import * as records from "../src/record.ts";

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

test("a record holds the stated facts and leaves out every other one", () => {
	ok("record" in records);
	const { free, kinds, on, onsite, text } = facts;
	const { record, session, sessions } = records;
	const stated = {
		name: text("Example"),
		categories: kinds("local", "shop"),
		schedule: sessions(session(on(1, 9), {})),
		attendance: onsite("14103", "みなと駅ビル"),
		price: free(),
		organizers: [text("Organizer")],
	};
	const absent = { space: undefined, address: undefined, aliases: [] };
	const venue = { name: "みなと駅ビル", area: "14103", ...absent };
	deepStrictEqual(stated.attendance, { mode: "onsite", venue });
	const { sources, ...made } = record("9c0r7mxe2gva", stated);
	const page = "https://9c0r7mxe2gva.example/";
	deepStrictEqual(made, {
		...stated,
		id: "9c0r7mxe2gva",
		aliases: [],
		readings: [],
		hoursNote: undefined,
		booking: undefined,
		officialPage: page,
		description: undefined,
		image: undefined,
		series: undefined,
	});
	deepStrictEqual(
		sources.map(({ id, address, basis }) => [id, address, basis]),
		[["official-pages", page, { kind: "facts" }]],
	);
});

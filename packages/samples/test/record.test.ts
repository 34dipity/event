import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as facts from "../src/facts.ts";
import * as records from "../src/record.ts";

test("a session is scheduled on its day unless the sample states more", () => {
	ok("sessions" in records);
	const { at, on } = facts;
	const { session, sessions } = records;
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

test("a period is scheduled between its days unless the sample states more", () => {
	ok("period" in records);
	const { at, on } = facts;
	const { period } = records;
	const unstated = {
		kind: "spanned",
		firstDay: 20_825,
		lastDay: 20_856,
		closedDays: undefined,
		start: undefined,
		end: undefined,
		lastEntry: undefined,
		specialHours: [],
		cancelledDays: [],
		status: "scheduled",
		previous: [],
	};
	deepStrictEqual(period(on(1, 7), on(2, 7), {}), unstated);
	const stated = { closedDays: [on(1, 12)], start: at(10), end: at(18) };
	deepStrictEqual(period(on(1, 7), on(2, 7), stated), {
		...unstated,
		closedDays: [20_830],
		start: 600,
		end: 1_080,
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

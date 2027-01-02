import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { check, domain, withoutError } from "./type-check.ts";

function entryWith(rank: string, end: string, lastDay: string): string {
	const shared = 'Pick<d.DayEntry<d.Scheduled>, "day" | "status" | "event">';
	const own = `{ rank: ${rank}; end: ${end}; lastDay: ${lastDay} }`;
	return `(held: ${shared} & ${own}): d.DayEntry<d.Scheduled> => held`;
}

test("the type check gives a last day to an entry of several days alone", () => {
	const mixed = [
		entryWith('"run"', "undefined", "undefined"),
		entryWith('"run"', "d.MinuteOfDay", "d.DayNumber"),
		entryWith('"unstated"', "undefined", "d.DayNumber"),
		entryWith("d.MinuteOfDay", "d.MinuteOfDay", "d.DayNumber"),
	];
	deepStrictEqual(withoutError(mixed, "TS2322"), []);
});

test("the type check reads the last day of an entry by its rank", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		"type Entry = d.DayEntry<d.Scheduled>;",
		"export function closingDay(entry: Entry): d.DayNumber {",
		'\treturn entry.rank === "run" ? entry.lastDay : entry.day;',
		"}",
		"export function start(entry: Entry): d.StartRank {",
		'\tconst run: "run" = entry.lastDay ? entry.rank : "run";',
		'\treturn entry.rank === "run" ? run : entry.rank;',
		"}",
	]);
	strictEqual(result, "0 ");
});

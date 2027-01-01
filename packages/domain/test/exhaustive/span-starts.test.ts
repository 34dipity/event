import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

interface Input {
	readonly last: number;
	readonly usual: number | undefined;
	readonly on: number;
	readonly own: number | undefined;
}

const MINUTES = [undefined, 0, 1, 1439, 1440, 1441, 2879];

const INPUTS: Input[] = [0, 1, 2].flatMap((last) =>
	MINUTES.flatMap((usual) =>
		MINUTES.flatMap((own) =>
			Array.from({ length: last + 1 }, (_, on) => ({ last, usual, on, own })),
		),
	),
);

function dayAt(value: number): domain.DayNumber {
	const day = domain.dayNumber(value);
	ok(day !== undefined);
	return day;
}

function timeAt(total: number | undefined): domain.MinuteOfDay | undefined {
	return total === undefined
		? undefined
		: domain.minuteOfDay(Math.floor(total / 60), total % 60);
}

function follows(early: number | undefined, late: number | undefined): boolean {
	return early !== undefined && late !== undefined && early === late + 1440;
}

function expected({ last, usual, on, own }: Input): string {
	const next = on < last && follows(own, usual);
	const previous = on > 0 && follows(usual, own);
	return next || previous ? "start-repeated" : "accepted";
}

function found({ last, usual, on, own }: Input): string {
	const open = { end: undefined, lastEntry: undefined };
	const fields = { day: dayAt(on), start: timeAt(own), ...open };
	const special = domain.dayHours(fields);
	ok(special.ok);
	const made = domain.spanning({
		...open,
		start: timeAt(usual),
		firstDay: dayAt(0),
		lastDay: dayAt(last),
		closedDays: undefined,
		specialHours: [special.value],
		status: { kind: "scheduled" },
	});
	if (!made.ok) {
		return made.reason;
	}
	ok(made.value.kind === "dated");
	const again = domain.dated(made.value.occurrences);
	return again.ok ? "accepted" : `dated: ${again.reason}`;
}

test("dated accepts every list of occurrences that spanning builds", () => {
	strictEqual(INPUTS.length, 294);
	const results = INPUTS.map(found);
	deepStrictEqual(results, INPUTS.map(expected));
	const shared = results.filter((each) => each === "start-repeated");
	strictEqual(shared.length, 18);
});

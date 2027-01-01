import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

interface Input {
	readonly last: number;
	readonly usual: number | undefined;
	readonly on: number;
	readonly own: number | undefined;
	readonly shut: number | undefined;
}

const MINUTES = [undefined, 0, 1, 1439, 1440, 1441, 2879];
const DAYS = [0, 1, 2];

const INPUTS: Input[] = MINUTES.flatMap((usual) =>
	MINUTES.flatMap((own) =>
		DAYS.flatMap((last) =>
			DAYS.flatMap((on) =>
				[undefined, ...DAYS].map((shut) => ({ last, usual, on, own, shut })),
			),
		),
	),
).filter(
	({ last, on, shut }) => on <= last && (shut ?? 0) <= last && shut !== on,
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

function expected({ last, usual, on, own, shut }: Input): string {
	if (last === 0) {
		return "single-day";
	}
	if (shut === 0 || shut === last) {
		return "boundary-day-closed";
	}
	const next = on < last && shut !== on + 1 && follows(own, usual);
	const previous = on > 0 && shut !== on - 1 && follows(usual, own);
	return next || previous ? "start-repeated" : "accepted";
}

function found({ last, usual, on, own, shut }: Input): string {
	const open = { end: undefined, lastEntry: undefined };
	const fields = { day: dayAt(on), start: timeAt(own), ...open };
	const special = domain.dayHours(fields);
	ok(special.ok);
	const made = domain.spanning({
		...open,
		start: timeAt(usual),
		firstDay: dayAt(0),
		lastDay: dayAt(last),
		closedDays: shut === undefined ? undefined : [dayAt(shut)],
		specialHours: [special.value],
		status: { kind: "scheduled" },
	});
	if (!made.ok) {
		return made.reason;
	}
	const listed = domain.openDays(made.value).map((each) => {
		const one = domain.occurrence(each);
		ok(one.ok);
		return one.value;
	});
	const again = domain.dated(listed);
	return again.ok ? "accepted" : `dated: ${again.reason}`;
}

test("dated accepts the open days of every span that spanning accepts", () => {
	strictEqual(INPUTS.length, 686);
	const results = INPUTS.map(found);
	deepStrictEqual(results, INPUTS.map(expected));
	const shared = results.filter((each) => each === "start-repeated");
	strictEqual(shared.length, 18);
});

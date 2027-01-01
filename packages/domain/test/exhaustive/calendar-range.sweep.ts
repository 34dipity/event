import { fail, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { lengthOf, shown } from "./gregorian.ts";

const FURTHEST = 100_000_000;
const MILLISECONDS_PER_DAY = 86_400_000;
const JAPAN_IS_AHEAD = 9 * 3_600_000;
const LAST_INSTANT = 8_640_000_000_000_000;

function dayAt(value: number): domain.DayNumber {
	const day = domain.dayNumber(value);
	return day === undefined ? fail(`day ${value} is refused`) : day;
}

function follows(before: domain.CivilDate, after: domain.CivilDate): boolean {
	if (before.day < lengthOf(before.year, before.month)) {
		return (
			after.day === before.day + 1 &&
			after.month === before.month &&
			after.year === before.year
		);
	}
	const turned = before.month === 12;
	return (
		after.day === 1 &&
		after.month === (turned ? 1 : before.month + 1) &&
		after.year === before.year + (turned ? 1 : 0)
	);
}

test("every day number has the next Gregorian date and returns from it", (t) => {
	ok("civilDate" in domain);
	strictEqual(shown(domain.civilDate(dayAt(0))), "1970-1-1");
	const first = dayAt(-FURTHEST);
	let before = domain.civilDate(first);
	strictEqual(shown(before), "-271821-4-20");
	strictEqual(domain.dayOf(before), first);
	let days = 1;
	for (let value = 1 - FURTHEST; value <= FURTHEST; value += 1) {
		const date = domain.civilDate(dayAt(value));
		if (!follows(before, date) || domain.dayOf(date) !== value) {
			ok(false, `day ${value}: ${shown(before)}, then ${shown(date)}`);
		}
		before = date;
		days += 1;
	}
	strictEqual(shown(before), "275760-9-13");
	strictEqual(days, 2 * FURTHEST + 1);
	t.diagnostic(`${days} days`);
});

test("civilDate agrees with Temporal.PlainDate on every 101st day", (t) => {
	ok("civilDate" in domain);
	const epoch = Temporal.PlainDate.from("1970-01-01");
	let compared = 0;
	for (let days = -FURTHEST; days <= FURTHEST; days += 101) {
		const date = domain.civilDate(dayAt(days));
		const expected = epoch.add({ days });
		const same =
			date.year === expected.year &&
			date.month === expected.month &&
			date.day === expected.day;
		if (!same) {
			ok(false, `day ${days}: ${shown(date)}, not ${expected.toString()}`);
		}
		compared += 1;
	}
	strictEqual(compared, 1_980_199);
	t.diagnostic(`${compared} days`);
});

test("dayInJapan turns at each midnight and never between midnights", () => {
	ok("dayInJapan" in domain);
	const dayOn = (milliseconds: number): number => {
		const at = domain.instant(milliseconds);
		return at === undefined ? Number.NaN : domain.dayInJapan(at);
	};
	for (let day = -FURTHEST; day <= FURTHEST; day += 1) {
		const midnight = day * MILLISECONDS_PER_DAY - JAPAN_IS_AHEAD;
		const first = Math.max(midnight, -LAST_INSTANT);
		const last = Math.min(midnight + MILLISECONDS_PER_DAY - 1, LAST_INSTANT);
		if (dayOn(first) !== day || dayOn(last) !== day) {
			ok(false, `day ${day} in Japan starts or ends at another instant`);
		}
	}
});

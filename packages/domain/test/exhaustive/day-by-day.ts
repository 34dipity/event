import { fail, ok } from "node:assert/strict";
import * as domain from "../../src/index.ts";
import { dateOf, weekdayOn } from "../days.ts";
import { between, day } from "../schedule-values.ts";

const MONDAY = 20_843;
const WEEK = [0, 1, 2, 3, 4, 5, 6];
const EARLIER = 30;

const NAMES = new Map<number, domain.Weekday>();
const ORDINALS = new Map<number, number>();
for (let value = MONDAY - EARLIER; value < MONDAY + 50; value += 1) {
	const isLater = Number(dateOf(value).slice(-2)) > 7;
	NAMES.set(value, weekdayOn(value));
	ORDINALS.set(value, isLater ? (ORDINALS.get(value - 7) ?? 0) + 1 : 1);
}

function walked(
	rule: domain.DaySelector,
	{ first, last }: domain.DayRange,
	holidays: readonly number[],
): string {
	const chosen: number[] = [];
	let isDue = false;
	for (let value = MONDAY - EARLIER; value <= last; value += 1) {
		const name = NAMES.get(value);
		const ordinal = ORDINALS.get(value);
		const isHoliday = holidays.includes(value);
		const isWeekend = name === "saturday" || name === "sunday";
		const isRest = isHoliday || isWeekend;
		const isNamed =
			rule.kind === "weekday" &&
			rule.weekday === name &&
			(rule.ordinalInMonth ?? ordinal) === ordinal;
		const isChosen: Record<string, boolean> = {
			weekend: isWeekend,
			workingDay: !isRest,
			publicHoliday: isHoliday,
			publicHolidayEve: holidays.includes(value + 1),
			kept: isNamed,
			skipped: isNamed && !isHoliday,
			moved: (isNamed && !isHoliday) || (isDue && !isRest),
		};
		if (
			value >= first &&
			isChosen[rule.kind === "weekday" ? rule.onHoliday : rule.kind]
		) {
			chosen.push(value);
		}
		isDue = isRest && (isDue || (isNamed && isHoliday));
	}
	return chosen.join(" ");
}

function weekdayRules(
	ordinals: readonly (1 | 2 | 3 | 4 | 5 | undefined)[],
): domain.DaySelector[] {
	return WEEK.map(weekdayOn).flatMap((weekday) =>
		ordinals.flatMap((ordinalInMonth) =>
			(["kept", "skipped", "moved"] as const).map(
				(onHoliday) =>
					({ kind: "weekday", weekday, ordinalInMonth, onHoliday }) as const,
			),
		),
	);
}

const USUAL: readonly domain.DaySelector[] = [
	{ kind: "weekend" },
	{ kind: "workingDay" },
	{ kind: "publicHoliday" },
	{ kind: "publicHolidayEve" },
	...weekdayRules([undefined]),
];
const MONTHLY = weekdayRules([1, 2, 3, 4, 5]);

function judgePeriod(period: domain.DayRange, holidays: number[]): number {
	const stated = between(MONDAY - EARLIER, period.last + 1);
	const days = holidays.map(day);
	const table = domain.publicHolidays({ ...stated, days });
	ok(table.ok);
	const rules = holidays.length < 2 ? [...USUAL, ...MONTHLY] : USUAL;
	for (const rule of rules) {
		const made = domain.selectDays([rule], period, table.value);
		const found = made.ok ? made.value.join(" ") : made.reason;
		const expected = walked(rule, period, holidays);
		if (found !== expected) {
			fail(JSON.stringify({ rule, period, holidays, found, expected }));
		}
	}
	return rules.length;
}

export function judge(longest: number): number {
	let judged = 0;
	for (let length = 1; length <= longest; length += 1) {
		for (const offset of WEEK) {
			const first = MONDAY + offset;
			const period = between(first, first + length - 1);
			judged += judgePeriod(period, []);
			for (let early = first - 4; early <= first + length; early += 1) {
				judged += judgePeriod(period, [early]);
				for (let late = early + 1; late <= first + length; late += 1) {
					judged += judgePeriod(period, [early, late]);
				}
			}
		}
	}
	return judged;
}

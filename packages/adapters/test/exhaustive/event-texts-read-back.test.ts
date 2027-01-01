import { deepStrictEqual, ok, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { booking } from "@event/domain";
import * as adapters from "../../src/index.ts";
import { readerOf } from "../event-texts-reader.ts";
import {
	accepted,
	between,
	dated,
	occurrence,
	on,
} from "../event-texts-values.ts";

test("the reader refuses a text that fits no day or two days", () => {
	const read = readerOf(between("2027-01-09", "2028-01-09"));
	const clear: [text: string, dates: string[]][] = [
		["", []],
		["2027年1月12日（火）、2027年1月11日（月）", ["2027-01-11", "2027-01-12"]],
		["2027年1月30日・2月1日", ["2027-01-30", "2027-02-01"]],
		["1月30日〜2月1日", ["2027-01-30", "2027-01-31", "2027-02-01"]],
	];
	for (const [text, dates] of clear) {
		deepStrictEqual(read(text), dates.map(on));
	}
	const readTwoWeeks = readerOf(between("2027-01-11", "2027-01-24"));
	const weekly = readTwoWeeks("月曜日（1月11日を除く）、1月12日（火）");
	deepStrictEqual(weekly, ["2027-01-12", "2027-01-18"].map(on));
	const unclear = [
		"1月9日（土）",
		"2月30日",
		"2027年1月11日（火）",
		"2027年1月12日（火）〜1月11日（月）",
		"2027年1月11日（月）・12日（火）・13日（水）",
		"月曜日（2027年1月12日を除く）",
		"毎週月曜日",
		"月曜日のみ",
		"約2027年1月12日（火）",
		"2027年1月12日（火）頃",
		"2027年1月11日（月）\u{FF5E}1月12日（火）",
	];
	for (const text of unclear) {
		throws(() => read(text));
	}
});

const STARTS = ["25", "26", "27", "28", "29", "30", "31"];
const LENGTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function datesFrom(first: string, length: number): string[] {
	const start = Temporal.PlainDate.from(first);
	return Array.from({ length }, (_, days) => start.add({ days }).toString());
}

function subsetsOf<Value>(values: readonly Value[]): Value[][] {
	const [first, ...rest] = values;
	return first === undefined
		? [[]]
		: subsetsOf(rest).flatMap((subset) => [subset, [first, ...subset]]);
}

test("daysText reads back as every set of days in up to ten days", () => {
	ok("daysText" in adapters);
	let judged = 0;
	for (const start of STARTS) {
		for (const length of LENGTHS) {
			const first = on(`2026-12-${start}`);
			const all = datesFrom(`2026-12-${start}`, length).map(on);
			const period = { first, last: all.at(-1) ?? first };
			const read = readerOf(period);
			for (const days of subsetsOf(all)) {
				deepStrictEqual(read(adapters.daysText(days, period)), days);
				judged += 1;
			}
		}
	}
	strictEqual(judged, 7 * 2046);
});

test("daysText reads back as every set of two weekdays in five weeks", () => {
	ok("daysText" in adapters);
	const period = between("2026-12-07", "2027-01-10");
	const all = datesFrom("2026-12-07", 35).map(on);
	const read = readerOf(period);
	let judged = 0;
	for (const one of [0, 1, 2, 3, 4, 5]) {
		for (const other of [1, 2, 3, 4, 5, 6].filter((each) => each > one)) {
			const chosen = all.filter((_, place) => [one, other].includes(place % 7));
			for (const days of subsetsOf(chosen)) {
				deepStrictEqual(read(adapters.daysText(days, period)), days);
				judged += 1;
			}
		}
	}
	strictEqual(judged, 21 * 1024);
});

function nearlyAllOf<Value>(values: readonly Value[]): Value[][] {
	return subsetsOf(values).filter((each) => each.length >= values.length - 2);
}

test("daysText reads back with two exceptions for each of two weekdays", () => {
	ok("daysText" in adapters);
	const period = between("2026-12-07", "2027-01-24");
	const all = datesFrom("2026-12-07", 49).map(on);
	const mondays = all.filter((_, place) => place % 7 === 0);
	const tuesdays = all.filter((_, place) => place % 7 === 1);
	const read = readerOf(period);
	const texts = new Set<string>();
	for (const some of nearlyAllOf(mondays)) {
		for (const others of nearlyAllOf(tuesdays)) {
			const chosen = new Set([...some, ...others]);
			const days = all.filter((day) => chosen.has(day));
			const text = adapters.daysText(days, period);
			deepStrictEqual(read(text), days);
			texts.add(text);
		}
	}
	strictEqual(texts.size, 29 * 29);
	const longest =
		"月曜日（12月7日、1月18日を除く）、火曜日（12月15日、1月12日を除く）";
	ok(texts.has(longest));
});

test("daysText reads back in a period of one year and in longer ones", () => {
	ok("daysText" in adapters);
	for (const length of [365, 366, 367, 800]) {
		const first = on("2027-02-27");
		const all = datesFrom("2027-02-27", length).map(on);
		const period = { first, last: all.at(-1) ?? first };
		const read = readerOf(period);
		for (const size of [1, 2, 3]) {
			for (const place of all.slice(size - 1).keys()) {
				const days = all.slice(place, place + size);
				deepStrictEqual(read(adapters.daysText(days, period)), days);
			}
		}
		const saturdays = all.filter((_, place) => place % 7 === 0);
		for (const place of saturdays.keys()) {
			const days = saturdays.toSpliced(place, 2);
			deepStrictEqual(read(adapters.daysText(days, period)), days);
		}
	}
});

test("bookingText reads back as every set of days among ten dates", () => {
	ok("bookingText" in adapters);
	for (const start of STARTS) {
		const dates = datesFrom(`2026-12-${start}`, 10);
		const tour = dated(...dates.map((date) => occurrence(date)));
		const first = on(`2026-12-${start}`);
		const all = dates.map(on);
		const read = readerOf({ first, last: all.at(-1) ?? first });
		const [, ...sets] = subsetsOf(all);
		for (const listed of sets) {
			const days = { kind: "listed", listed } as const;
			const fields = { rule: "required", days, note: undefined } as const;
			const text = adapters.bookingText(accepted(booking(fields)), tour);
			ok(text.endsWith("のみ必要"));
			deepStrictEqual(read(text.replace("のみ必要", "")), listed);
		}
	}
});

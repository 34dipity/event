import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

const DIGEST_OF_THE_AREAS =
	"291fafa204c0d15194e2f56af63fb92e2000d3b03f99bf26ebd23f5772abe983";

const KINDS = {
	prefecture: /^(0[1-9]|[1-3]\d|4[0-7]),.+[都道府県]$/,
	"designated city": /^\d\d1\d\d,.+市$/,
	"ward of a designated city": /^\d\d1(?!00)\d\d,.+市.+区$/,
	"special ward": /^131(?!00)\d\d,[^市]+区$/,
	"other city": /^\d\d2(?!00)\d\d,.+市$/,
	town: /^\d\d(?!300)[3-7]\d\d,.+町$/,
	village: /^\d\d(?!300)[3-7]\d\d,.+村$/,
};

function textOf(list: string): string {
	const address = new URL(`../../../data/${list}.csv`, import.meta.url);
	return readFileSync(address, "utf8");
}

function rowsOf(list: string): string[] {
	return textOf(list).split("\n").slice(1, -1);
}

test("readAreaTable reads each line of the official list in the order of the codes", () => {
	ok("readAreaTable" in adapters);
	const rows = rowsOf("areas");
	const codes = rows.map((row) => row.replace(/,.*/, ""));
	deepStrictEqual(codes, [...new Set(codes)].toSorted());
	const pairs = rows.map((row) => row.split(","));
	const value = pairs.map(([area, name]) => ({ area, name }));
	const read = adapters.readAreaTable(textOf("areas"));
	deepStrictEqual(read, { ok: true, value });
});

test("the official list of areas agrees with the official totals of each kind", () => {
	const rows = rowsOf("areas");
	const totals = Object.entries(KINDS).map(([kind, pattern]) => [
		kind,
		rows.filter((row) => pattern.test(row)).length,
	]);
	deepStrictEqual(Object.fromEntries(totals), {
		prefecture: 47,
		"designated city": 20,
		"ward of a designated city": 171,
		"special ward": 23,
		"other city": 772,
		town: 743,
		village: 189,
	});
	equal(rows.length, 1965);
});

test("each ward of the official list follows the one city that its name starts with", () => {
	const rows = rowsOf("areas");
	const cities = rows.filter((row) => row.endsWith("市"));
	const isWard = KINDS["ward of a designated city"];
	for (const ward of rows.filter((row) => isWard.test(row))) {
		const inThePrefecture = cities.filter((city) =>
			city.startsWith(ward.slice(0, 2)),
		);
		const named = inThePrefecture.filter((city) =>
			ward.startsWith(city.slice(6), 6),
		);
		deepStrictEqual(named, [cities.findLast((city) => city < ward)]);
	}
});

test("the official list of areas keeps the digest of its compared copy", () => {
	const digest = createHash("sha256").update(textOf("areas")).digest("hex");
	equal(digest, DIGEST_OF_THE_AREAS);
});

const DATES = [
	["01-01", "元日"],
	["02-11", "建国記念の日"],
	["02-23", "天皇誕生日"],
	["04-29", "昭和の日"],
	["05-03", "憲法記念日"],
	["05-04", "みどりの日"],
	["05-05", "こどもの日"],
	["08-11", "山の日"],
	["11-03", "文化の日"],
	["11-23", "勤労感謝の日"],
] as const;

const MONDAYS = [
	[1, 2, "成人の日"],
	[7, 3, "海の日"],
	[9, 3, "敬老の日"],
	[10, 2, "スポーツの日"],
] as const;

const EQUINOXES = [
	["2026-03-20", "春分の日"],
	["2026-09-23", "秋分の日"],
	["2027-03-21", "春分の日"],
	["2027-09-23", "秋分の日"],
] as const;

type Holiday = readonly [day: string, name: string];

function after(day: string, days: number): string {
	return Temporal.PlainDate.from(day).add({ days }).toString();
}

function isOn(weekday: number, day: string): boolean {
	return Temporal.PlainDate.from(day).dayOfWeek === weekday;
}

function namedDaysOf(year: number): Holiday[] {
	const dates = DATES.map(([date, name]): Holiday => [`${year}-${date}`, name]);
	const mondays = MONDAYS.flatMap(([month, ordinal, name]): Holiday[] => {
		const first = `${year}-${String(month).padStart(2, "0")}-01`;
		const week = [0, 1, 2, 3, 4, 5, 6].map((days) =>
			after(first, 7 * (ordinal - 1) + days),
		);
		return week.filter((day) => isOn(1, day)).map((day) => [day, name]);
	});
	return [...dates, ...mondays];
}

function substitutesOf(named: ReadonlySet<string>): string[] {
	const sundays = [...named].filter((day) => isOn(7, day));
	return sundays.flatMap((sunday) => {
		const later = [1, 2, 3, 4, 5, 6].map((days) => after(sunday, days));
		return later.filter((day) => !named.has(day)).slice(0, 1);
	});
}

function daysBetween(named: ReadonlySet<string>): string[] {
	const next = [...named].map((day) => after(day, 1));
	return next.filter((day) => !named.has(day) && named.has(after(day, 1)));
}

test("the official list of public holidays holds the days of the law and no other", () => {
	const named = [...[2026, 2027].flatMap(namedDaysOf), ...EQUINOXES];
	const days = new Set(named.map(([day]) => day));
	const unnamed = new Set([...substitutesOf(days), ...daysBetween(days)]);
	const holidays = [...named, ...[...unnamed].map((day) => [day, "休日"])];
	const rows = holidays.map((holiday) => holiday.join(",")).toSorted();
	deepStrictEqual(rowsOf("public-holidays"), rows);
});

test("readPublicHolidays reads each day of the official list", () => {
	ok("readPublicHolidays" in adapters);
	const numberOf = (day: string): number =>
		Temporal.PlainDate.from("1970-01-01").until(day).days;
	const days = rowsOf("public-holidays").map((row) => row.slice(0, 10));
	const read = adapters.readPublicHolidays(textOf("public-holidays"));
	const value = {
		first: numberOf("2026-01-01"),
		last: numberOf("2027-12-31"),
		days: days.map(numberOf),
	};
	deepStrictEqual(read, { ok: true, value });
});

import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { dayFrom, lineOf } from "../checked-values.ts";

const WINDOW = [0, 1, 2, 3, 4, 5, 6, 7].map((day) => 20_850 + day);
const LISTABLE = [1, 2, 4, 6].map((day) => 20_850 + day);
const RULES = ["required", "offered", "optional", "notNeeded"] as const;

const MARKERS = new Map([
	["required every", "required"],
	["required listed", "requiredOnSomeDays"],
	["required unnamed", "requiredOnSomeDays"],
	["offered", "offered"],
]);

function everyDays(): domain.BookingDays[] {
	const listable = LISTABLE.map(dayFrom);
	const lists: (readonly domain.DayNumber[])[] = [[]];
	for (const list of lists) {
		if (list.length < 3) {
			lists.push(...listable.map((day) => [...list, day]));
		}
	}
	const listed = lists.map(
		(list) => ({ kind: "listed", listed: list }) as const,
	);
	return [{ kind: "every" }, { kind: "unnamed" }, ...listed];
}

function everyBooking(): domain.BookingFields[] {
	const notes = [undefined, lineOf("抽選")];
	return RULES.flatMap((rule) =>
		everyDays().flatMap((days) => notes.map((note) => ({ rule, days, note }))),
	);
}

function held(fields: domain.BookingFields): unknown {
	const { rule, note } = fields;
	if (rule !== "required") {
		return { rule, note };
	}
	const { days } = fields;
	if (days.kind !== "listed") {
		return { rule, days, note };
	}
	const numbers: readonly number[] = days.listed;
	const listed = WINDOW.filter((day) => numbers.includes(day));
	if (listed.length === 0) {
		return "no-listed-day";
	}
	return listed.length < days.listed.length
		? "listed-day-repeated"
		: { rule, days: { kind: "listed", listed }, note };
}

test("booking judges every rule with every case of its days", () => {
	ok("booking" in domain);
	let accepted = 0;
	for (const fields of everyBooking()) {
		const made = domain.booking(fields);
		deepStrictEqual(made.ok ? made.value : made.reason, held(fields));
		accepted += made.ok ? 1 : 0;
	}
	strictEqual(accepted, 2 * (2 + 40 + 3 * 87));
});

function markerFor(fields: domain.BookingFields, today: number): string {
	if (fields.rule !== "required") {
		return String(MARKERS.get(fields.rule));
	}
	const { kind } = fields.days;
	const last = kind === "listed" ? Math.max(...fields.days.listed) : today;
	return String(today > last ? undefined : MARKERS.get(`required ${kind}`));
}

test("bookingMarker agrees with the table of markers on every day", () => {
	ok("bookingMarker" in domain);
	const counts = new Map<string, number>();
	for (const fields of everyBooking()) {
		const made = domain.booking(fields);
		for (const today of made.ok ? WINDOW : []) {
			const value = made.ok ? made.value : undefined;
			const marker = String(domain.bookingMarker(value, dayFrom(today)));
			strictEqual(marker, markerFor(fields, today));
			counts.set(marker, (counts.get(marker) ?? 0) + 1);
		}
	}
	deepStrictEqual(Object.fromEntries(counts), {
		required: 2 * 8,
		requiredOnSomeDays: 2 * (8 + 241),
		offered: 2 * 87 * 8,
		undefined: 2 * (2 * 87 * 8 + 79),
	});
});

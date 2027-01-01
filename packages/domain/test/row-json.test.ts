import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, integer, property } from "fast-check";
import * as domain from "../src/index.ts";
import { eventsOfEveryKind } from "./arbitrary-event.ts";
import { chargeOf, lineOf } from "./checked-values.ts";
import {
	areaTableOf,
	bookingOn,
	fullEvent,
	plainEvent,
	recordOf,
	venueIn,
} from "./event-values.ts";
import {
	accepted,
	basic,
	day,
	hours,
	key,
	moment,
	period,
	span,
	spanned,
	unstatedSpan,
} from "./schedule-values.ts";

function isPlain(value: unknown): value is object {
	return Object.prototype.toString.call(value) === "[object Object]";
}

function withoutAbsentFacts(value: unknown): unknown {
	if (Array.isArray(value)) {
		return value.map(withoutAbsentFacts);
	}
	if (!isPlain(value)) {
		return value;
	}
	const facts = Object.entries(value).filter(([, fact]) => fact !== undefined);
	return Object.fromEntries(
		facts.map(([name, fact]) => [name, withoutAbsentFacts(fact)]),
	);
}

function isRow(value: unknown): value is domain.Row {
	return isPlain(value) && "schedule" in value;
}

function answers(row: domain.Row, today: domain.DayNumber): object {
	const { id, schedule, booking, price } = row;
	const entries = domain.calendarEntries(id, schedule);
	return {
		entries,
		open: domain.meets(schedule, { first: today, last: today }),
		ended: domain.hasEnded(schedule, today),
		marker: domain.bookingMarker(booking, today),
		price: domain.priceSummary(price, today, entries[0]?.firstDay ?? today),
	};
}

function checkRestored(event: domain.EventFields, days: number[]): void {
	const table = areaTableOf(["45", "星見県"], ["45201", "青葉市"]);
	const row = accepted(domain.rowOf(recordOf(event), table));
	const text = JSON.stringify(row);
	const restored: unknown = JSON.parse(text);
	ok(isRow(restored));
	strictEqual(JSON.stringify(restored), text);
	deepStrictEqual(restored, withoutAbsentFacts(row));
	for (const today of days.map(day)) {
		deepStrictEqual(answers(restored, today), answers(row, today));
	}
}

function everyKind(): domain.EventFields[] {
	const charges = [
		chargeOf("前売", 1200, { lastDay: day(12) }),
		chargeOf("予約", 1300, { lastDay: undefined }),
		chargeOf(undefined, 1500),
		chargeOf("物販", undefined),
	];
	const late = { ...basic, key: key("late-show"), ...moment(14, 25) };
	const moved = { ...late, previous: [moment(12, 19), moment(13)] };
	const made = domain.occurrence({ ...moved, status: "postponed" });
	const interrupted = {
		...span(10, 14, [12]),
		specialHours: [hours(11), hours(13, 9, 12)],
		cancelledDays: [day(13)],
	};
	const extended = { ...unstatedSpan(10, 20), previous: [period(10, 17)] };
	return [
		{ ...plainEvent(), name: lineOf('星の市 "夜" \\ 🎪') },
		{
			...plainEvent(),
			schedule: accepted(domain.dated([accepted(made)])),
			price: accepted(domain.price({ kind: "free" })),
			booking: accepted(domain.booking({ rule: "optional", note: undefined })),
		},
		{
			...fullEvent(),
			schedule: spanned(interrupted),
			attendance: { mode: "onsite", venue: venueIn("45201") },
			price: accepted(domain.price({ kind: "paid", charges })),
			booking: bookingOn("offered", [11, 13]),
		},
		{
			...fullEvent(),
			schedule: spanned(extended),
			price: accepted(domain.price({ kind: "order", charges: [] })),
			booking: bookingOn("required", [10, 20]),
		},
	];
}

test("a row of each kind answers the same after a journey as JSON", () => {
	ok("rowOf" in domain);
	const days = Array.from({ length: 200 }, (_, index) => index);
	for (const event of everyKind()) {
		const over = days.map((on) => domain.hasEnded(event.schedule, day(on)));
		strictEqual(new Set(over).size, 2);
		checkRestored(event, days);
	}
});

test("generated rows of every kind keep their facts as JSON", async () => {
	ok("rowOf" in domain);
	const check = (events: domain.EventFields[], today: number): void => {
		for (const event of events) {
			checkRestored(event, [today]);
		}
	};
	const todays = integer({ min: 0, max: 120 });
	await assert(property(eventsOfEveryKind(), todays, check));
});

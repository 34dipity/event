import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { bookingOn, fullEvent, plainEvent, readingOf } from "./event-values.ts";
import {
	accepted,
	basic,
	day,
	held,
	key,
	moment,
	reasonOf,
	span,
	spanned,
	unstatedSpan,
} from "./schedule-values.ts";

test("eventRecord keeps the facts of an event and drops an unknown field", () => {
	ok("eventRecord" in domain);
	for (const fields of [plainEvent(), fullEvent()]) {
		const noisy = { ...fields, rank: 7 };
		deepStrictEqual(domain.eventRecord(noisy), { ok: true, value: fields });
	}
});

test("eventRecord refuses an alias that repeats or equals the name", () => {
	ok("eventRecord" in domain);
	const name = lineOf("星の市");
	const nickname = lineOf("ほしいち");
	const label = lineOf("Hoshi Market");
	const refused: [domain.Line[], string][] = [
		[[nickname, nickname], "alias-repeated"],
		[[nickname, label, nickname], "alias-repeated"],
		[[name, name], "alias-repeated"],
		[[name], "alias-equals-name"],
		[[nickname, name], "alias-equals-name"],
	];
	for (const [aliases, reason] of refused) {
		const made = domain.eventRecord({ ...plainEvent(), name, aliases });
		deepStrictEqual(made, { ok: false, reason });
	}
});

test("eventRecord refuses a reading or an organizer that repeats", () => {
	ok("eventRecord" in domain);
	const readings = ["ほしのいち", "ほしいち", "ほしのいち"].map(readingOf);
	const organizers = ["星見台文化財団", "星見台文化財団"].map(lineOf);
	deepStrictEqual(domain.eventRecord({ ...plainEvent(), readings }), {
		ok: false,
		reason: "reading-repeated",
	});
	deepStrictEqual(domain.eventRecord({ ...plainEvent(), organizers }), {
		ok: false,
		reason: "organizer-repeated",
	});
});

test("an event record stays the same when its lists change later", () => {
	ok("eventRecord" in domain);
	const aliases = [lineOf("ほしいち")];
	const readings = [readingOf("ほしのいち")];
	const organizers = [lineOf("星見台文化財団")];
	const lists = { aliases, readings, organizers };
	const made = domain.eventRecord({ ...plainEvent(), ...lists });
	for (const list of [aliases, readings, organizers]) {
		list.pop();
	}
	deepStrictEqual(made.ok && made.value, {
		...plainEvent(),
		aliases: ["ほしいち"],
		readings: ["ほしのいち"],
		organizers: ["星見台文化財団"],
	});
});

test("eventRecord refuses a listed booking day on which nothing is open", () => {
	ok("eventRecord" in domain);
	const closed = span(10, 14, [12]);
	const stated = spanned({ ...closed, cancelledDays: [day(13)] });
	const unstated = spanned(unstatedSpan(10, 14));
	const moved = { ...basic, key: key("moved"), ...moment(13, 19) };
	const later = { ...moved, previous: [moment(11)] };
	const last = accepted(domain.occurrence({ ...later, status: "cancelled" }));
	const list = accepted(domain.dated([held(10), last]));
	const rows: [domain.Schedule, accepts: number[], refuses: number[]][] = [
		[stated, [10, 11, 13, 14], [9, 12, 15]],
		[unstated, [10, 11, 12, 13, 14], [9, 15]],
		[list, [10, 13], [9, 11, 12, 14]],
	];
	for (const [schedule, open, shut] of rows) {
		for (const rule of ["required", "offered"] as const) {
			const judged = (days: readonly number[]): string => {
				const booking = bookingOn(rule, days);
				const event = { ...plainEvent(), schedule, booking };
				return reasonOf(domain.eventRecord(event));
			};
			strictEqual(judged(open), "accepted");
			for (const each of open) {
				strictEqual(judged([each]), "accepted");
			}
			for (const each of shut) {
				strictEqual(judged([each]), "booking-day-outside-schedule");
				strictEqual(judged([10, each]), "booking-day-outside-schedule");
			}
		}
	}
});

test("eventRecord accepts a booking that lists no day", () => {
	ok("eventRecord" in domain);
	const note = undefined;
	const bookings: domain.BookingFields[] = [
		{ rule: "required", days: { kind: "every" }, note },
		{ rule: "offered", days: { kind: "unnamed" }, note },
		{ rule: "optional", note },
		{ rule: "notNeeded", note },
	];
	for (const fields of bookings) {
		const booking = accepted(domain.booking(fields));
		const made = domain.eventRecord({ ...plainEvent(), booking });
		deepStrictEqual(made, { ok: true, value: { ...plainEvent(), booking } });
	}
});

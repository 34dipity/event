import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf, sourceOf } from "./checked-values.ts";
import {
	bookingOn,
	fullEvent,
	licence,
	plainEvent,
	readingOf,
	venueIn,
} from "./event-values.ts";
import {
	accepted,
	basic,
	day,
	held,
	key,
	moment,
	period,
	reasonOf,
	STATUSES,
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

test("eventRecord copies the known fields of each attendance", () => {
	ok("eventRecord" in domain);
	const venue = venueIn("45102");
	const noise = { venue, rank: 7 };
	const kinds: domain.Attendance[] = [
		{ mode: "onsite", venue },
		{ mode: "mixed", venue },
		{ mode: "online" },
	];
	for (const attendance of kinds) {
		const noisy = { ...noise, ...attendance };
		const made = domain.eventRecord({ ...plainEvent(), attendance: noisy });
		deepStrictEqual(made.ok && made.value.attendance, attendance);
	}
});

test("eventRecord copies the known fields of a description", () => {
	ok("eventRecord" in domain);
	const text = lineOf("星の下で開く市。");
	for (const origin of ["written", "licensed"] as const) {
		const noisy = { origin, text, rank: 7 };
		const made = domain.eventRecord({ ...fullEvent(), description: noisy });
		deepStrictEqual(made.ok && made.value.description, { origin, text });
	}
});

test("eventRecord copies the known fields of an image and of its basis", () => {
	ok("eventRecord" in domain);
	const { image } = fullEvent();
	ok(image !== undefined);
	const noise = { rank: 7 };
	const permission = accepted(domain.permission(["list", "feeds"]));
	const bases: [given: domain.ImageBasis, kept: domain.ImageBasis][] = [
		[{ ...noise, ...licence() }, licence()],
		[{ ...noise, kind: "searchPreview" }, { kind: "searchPreview" }],
		[permission, permission],
	];
	for (const [given, basis] of bases) {
		const noisy = { ...noise, ...image, basis: given };
		const made = domain.eventRecord({ ...plainEvent(), image: noisy });
		deepStrictEqual(made.ok && made.value.image, { ...image, basis });
	}
});

test("eventRecord refuses a move online of an event without an online part", () => {
	ok("eventRecord" in domain);
	const venue = venueIn("45");
	const later = { ...basic, key: key("day-2"), ...moment(12) };
	for (const status of STATUSES) {
		const moved = status === "rescheduled";
		const entry = { ...later, status, previous: moved ? [moment(11)] : [] };
		const second = accepted(domain.occurrence(entry));
		const list = accepted(domain.dated([held(10), second, held(14)]));
		const previous = moved ? [period(9)] : [];
		const whole = spanned({ ...span(10, 12), status, previous });
		for (const schedule of [list, whole]) {
			const event = { ...plainEvent(), schedule };
			const online = domain.eventRecord(event);
			strictEqual(reasonOf(online), "accepted");
			const mixed = { mode: "mixed", venue } as const;
			const both = domain.eventRecord({ ...event, attendance: mixed });
			strictEqual(reasonOf(both), "accepted");
			const onsite = { mode: "onsite", venue } as const;
			const made = domain.eventRecord({ ...event, attendance: onsite });
			strictEqual(
				reasonOf(made),
				status === "movedOnline"
					? "moved-online-without-online-mode"
					: "accepted",
			);
		}
	}
});

test("eventRecord refuses a licensed text without a licensed source", () => {
	ok("eventRecord" in domain);
	const files = sourceOf("files", "market");
	const hall = sourceOf("hoshimi-hall", "31");
	const city = { ...sourceOf("hoshimi-city", "31"), basis: licence() };
	const refused = "licensed-text-without-licence";
	const rows: ["written" | "licensed", domain.Source[], string][] = [
		["written", [files], "accepted"],
		["written", [files, city], "accepted"],
		["licensed", [city], "accepted"],
		["licensed", [files, city], "accepted"],
		["licensed", [city, files], "accepted"],
		["licensed", [files], refused],
		["licensed", [files, hall], refused],
	];
	for (const [origin, list, reason] of rows) {
		const description = { origin, text: lineOf("星の下で開く市。") };
		const sources = accepted(domain.sources(list));
		const event = { ...fullEvent(), description, sources };
		strictEqual(reasonOf(domain.eventRecord(event)), reason);
	}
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

import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import {
	areaTableOf,
	fullEvent,
	plainEvent,
	recordOf,
	venueIn,
} from "./event-values.ts";
import { accepted, day } from "./schedule-values.ts";

test("rowOf carries what a list reads and leaves the other facts out", () => {
	ok("rowOf" in domain);
	const event = fullEvent();
	const table = areaTableOf(["45", "星見県"], ["45201", "青葉市"]);
	deepStrictEqual(domain.rowOf(recordOf(event), table), {
		ok: true,
		value: {
			id: event.id,
			name: event.name,
			aliases: event.aliases,
			readings: event.readings,
			categories: event.categories,
			schedule: event.schedule,
			attendance: event.attendance,
			price: event.price,
			booking: {
				rule: "required",
				days: { kind: "listed", listed: [10, 12] },
				note: undefined,
			},
			organizers: event.organizers,
			officialPage: event.officialPage,
			areas: [
				{ area: "45", name: "星見県" },
				{ area: "45201", name: "青葉市" },
			],
		},
	});
});

test("rowOf names the path of an area and refuses an unknown area", () => {
	ok("rowOf" in domain);
	const city: [string, string] = ["45100", "星見市"];
	const ward: [string, string] = ["45102", "星見市南区"];
	const table = areaTableOf(["45", "星見県"], city, ward, ["46", "海辺県"]);
	const paths: [area: string, path: string[] | undefined][] = [
		["45", ["星見県"]],
		["45100", ["星見県", "星見市"]],
		["45102", ["星見県", "星見市", "星見市南区"]],
		["46", ["海辺県"]],
		["45101", undefined],
		["47", undefined],
	];
	for (const mode of ["onsite", "mixed"] as const) {
		for (const [area, path] of paths) {
			const attendance = { mode, venue: venueIn(area) };
			const record = recordOf({ ...plainEvent(), attendance });
			const made = domain.rowOf(record, table);
			deepStrictEqual(
				made.ok ? made.value.areas.map(({ name }) => name) : made.reason,
				path ?? "unknown-area",
			);
		}
	}
});

test("rowOf gives an online event an empty path beside any table", () => {
	ok("rowOf" in domain);
	for (const table of [areaTableOf(), areaTableOf(["45", "星見県"])]) {
		const made = domain.rowOf(recordOf(plainEvent()), table);
		deepStrictEqual(made.ok && made.value.areas, []);
	}
});

test("rowOf drops the note of each booking and keeps its rule and days", () => {
	ok("rowOf" in domain);
	const note = lineOf("抽選");
	const bookings: domain.BookingFields[] = [
		{ rule: "required", days: { kind: "every" }, note },
		{ rule: "required", days: { kind: "listed", listed: [day(10)] }, note },
		{ rule: "offered", days: { kind: "unnamed" }, note },
		{ rule: "optional", note },
		{ rule: "notNeeded", note },
	];
	for (const fields of bookings) {
		const booking = accepted(domain.booking(fields));
		const record = recordOf({ ...plainEvent(), booking });
		const made = domain.rowOf(record, areaTableOf());
		deepStrictEqual(made.ok && made.value.booking, {
			...fields,
			note: undefined,
		});
		deepStrictEqual(record.booking, fields);
	}
});

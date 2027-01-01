import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { dayFrom } from "./checked-values.ts";

const TODAY = 20_850;

function markerOf(fields: domain.BookingFields): string | undefined {
	const made = domain.booking(fields);
	ok(made.ok);
	return domain.bookingMarker(made.value, dayFrom(TODAY));
}

test("bookingMarker names a booking that a visitor needs or can make", () => {
	ok("bookingMarker" in domain);
	const note = undefined;
	const rows: [domain.BookingFields, string | undefined][] = [
		[{ rule: "required", days: { kind: "every" }, note }, "required"],
		[
			{ rule: "required", days: { kind: "unnamed" }, note },
			"requiredOnSomeDays",
		],
		[{ rule: "offered", days: { kind: "every" }, note }, "offered"],
		[{ rule: "offered", days: { kind: "unnamed" }, note }, "offered"],
		[{ rule: "optional", note }, undefined],
		[{ rule: "notNeeded", note }, undefined],
	];
	for (const [fields, marker] of rows) {
		strictEqual(markerOf(fields), marker);
	}
	strictEqual(domain.bookingMarker(undefined, dayFrom(TODAY)), undefined);
});

test("bookingMarker names listed days up to the last one", () => {
	ok("bookingMarker" in domain);
	const markers = [
		["required", "requiredOnSomeDays"],
		["offered", "offered"],
	] as const;
	const rows: [number[], ahead: boolean][] = [
		[[TODAY], true],
		[[TODAY + 1], true],
		[[TODAY - 1], false],
		[[TODAY - 2, TODAY], true],
		[[TODAY - 2, TODAY - 1, TODAY + 9], true],
		[[TODAY - 9, TODAY - 1], false],
	];
	for (const [numbers, ahead] of rows) {
		const days = { kind: "listed", listed: numbers.map(dayFrom) } as const;
		for (const [rule, marker] of markers) {
			const found = markerOf({ rule, days, note: undefined });
			strictEqual(found, ahead ? marker : undefined, numbers.join());
		}
	}
});

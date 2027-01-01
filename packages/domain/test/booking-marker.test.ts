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
		[{ rule: "offered", note }, "offered"],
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
	const rows: [number[], string | undefined][] = [
		[[TODAY], "requiredOnSomeDays"],
		[[TODAY + 1], "requiredOnSomeDays"],
		[[TODAY - 1], undefined],
		[[TODAY - 2, TODAY], "requiredOnSomeDays"],
		[[TODAY - 2, TODAY - 1, TODAY + 9], "requiredOnSomeDays"],
		[[TODAY - 9, TODAY - 1], undefined],
	];
	for (const [numbers, marker] of rows) {
		const days = { kind: "listed", listed: numbers.map(dayFrom) } as const;
		const found = markerOf({ rule: "required", days, note: undefined });
		strictEqual(found, marker, numbers.join());
	}
});

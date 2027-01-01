import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { basic, key, moment, reasonOf, STATUSES } from "../schedule-values.ts";
import { arrangements, countsOf } from "./enumeration.ts";

const HOURS = [undefined, 0, 10];

function moved(earlier: domain.Moment, { day, start }: domain.Moment): boolean {
	const later = earlier.start !== undefined && earlier.start !== start;
	return earlier.day !== day || later;
}

function reasonFor(fields: domain.OccurrenceFields): string {
	const { previous, status } = fields;
	const names = previous.map(
		({ day, start }) => `${day} at ${start ?? "none"}`,
	);
	if (names.some((each, index) => names[index + 1] === each)) {
		return "previous-repeated";
	}
	const newest = previous.slice(-1);
	if (newest.some((each) => !moved(each, fields))) {
		return "previous-unchanged";
	}
	const known = newest.some((each) => moved(each, fields));
	return status === "rescheduled" && !known
		? "rescheduled-without-move"
		: "accepted";
}

function judged(fields: domain.OccurrenceFields): string {
	const made = domain.occurrence(fields);
	const reason = reasonOf(made);
	strictEqual(reason, reasonFor(fields));
	if (made.ok) {
		deepStrictEqual(made.value, fields);
	}
	return reason;
}

test("occurrence agrees with the rules for every list of up to three moments", () => {
	ok("occurrence" in domain);
	const moments = [10, 11].flatMap((on) =>
		HOURS.map((hour) => moment(on, hour)),
	);
	const all = [0, 1, 2, 3]
		.flatMap((length) => arrangements(moments, length))
		.flatMap((previous) =>
			STATUSES.flatMap((status) =>
				HOURS.map((hour) => {
					const now = { ...moment(10, hour), key: key("a") };
					return { ...basic, ...now, status, previous };
				}),
			),
		);
	strictEqual(all.length, 3_885);
	deepStrictEqual(countsOf(all, judged), {
		"previous-repeated": 1_080,
		"previous-unchanged": 775,
		"rescheduled-without-move": 3,
		accepted: 2_027,
	});
});

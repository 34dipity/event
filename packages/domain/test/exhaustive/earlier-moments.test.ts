import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import {
	at,
	basic,
	key,
	moment,
	reasonOf,
	STATUSES,
} from "../schedule-values.ts";
import { arrangements, countsOf } from "./enumeration.ts";

const HOURS = [undefined, 0, 24];

function changed(earlier: domain.Moment, now: domain.Moment): boolean {
	const later = earlier.start !== undefined && earlier.start !== now.start;
	return earlier.day !== now.day || later;
}

function clock({ day, start = at(0) }: domain.Moment): string {
	const epoch = Temporal.PlainDateTime.from("1970-01-01");
	return epoch.add({ days: day, minutes: start }).toString();
}

function moved({ previous, ...now }: domain.OccurrenceFields): boolean {
	return previous.some((each) => {
		const timed = ![each.start, now.start].includes(undefined);
		return timed ? clock(each) !== clock(now) : each.day !== now.day;
	});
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
	if (newest.some((each) => !changed(each, fields))) {
		return "previous-unchanged";
	}
	if (moved(fields)) {
		return status === "scheduled" ? "scheduled-after-move" : "accepted";
	}
	return status === "rescheduled" ? "rescheduled-without-move" : "accepted";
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
				moments.map((now) => {
					return { ...basic, ...now, key: key("a"), status, previous };
				}),
			),
		);
	strictEqual(all.length, 7_770);
	deepStrictEqual(countsOf(all, judged), {
		"previous-repeated": 2_160,
		"previous-unchanged": 1_550,
		"rescheduled-without-move": 48,
		"scheduled-after-move": 764,
		accepted: 3_248,
	});
});

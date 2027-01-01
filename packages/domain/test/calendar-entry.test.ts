import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { day, span, spanned } from "./schedule-values.ts";

const event = domain.eventId("0123456789ab");

test("calendarEntries gives a run one entry without a time", () => {
	ok("calendarEntries" in domain && event !== undefined);
	const made = spanned({
		...span(20_800, 20_807, [20_802]),
		cancelledDays: [day(20_805)],
		status: "movedOnline",
	});
	deepStrictEqual(domain.calendarEntries(event, made), [
		{
			identifier: "0123456789ab",
			firstDay: 20_800,
			lastDay: 20_807,
			start: undefined,
			end: undefined,
			status: "movedOnline",
		},
	]);
});

import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import {
	accepted,
	at,
	day,
	earlierEntriesFor,
	key,
	moment,
	period,
	reasonOf,
	STATUSES,
	span,
} from "../schedule-values.ts";
import { countsOf } from "./enumeration.ts";
import { hasPassed } from "./last-minute.ts";
import { endedOn } from "./span-model.ts";

function everyMix(): domain.Hours[] {
	const times = [undefined, at(0), at(23, 59), at(24), at(24, 1), at(47, 59)];
	const mixes = times.flatMap((start) =>
		times.flatMap((end) =>
			times.map((lastEntry) => ({ start, end, lastEntry })),
		),
	);
	return mixes.filter((mix) => domain.dayHours({ ...mix, day: day(11) }).ok);
}

function compare(
	schedule: domain.Schedule,
	passed: (today: domain.DayNumber) => boolean,
): void {
	const around = [10, 11, 12, 13, 14, 99, 100, 101, 102, 103].map(day);
	const ended = around.filter((today) => domain.hasEnded(schedule, today));
	deepStrictEqual(ended, around.filter(passed));
}

test("hasEnded agrees with the last minute of every mix of times", () => {
	ok("hasEnded" in domain);
	const mixes = everyMix();
	strictEqual(mixes.length, 46);
	for (const times of mixes) {
		for (const status of STATUSES) {
			const previous = earlierEntriesFor(status, moment(5));
			const now = { ...times, key: key("a"), day: day(11), status, previous };
			const one = accepted(domain.occurrence(now));
			const list = accepted(domain.dated([one]));
			compare(list, (today) => hasPassed([now], status, today));
		}
	}
});

function everySpan(): domain.Span[] {
	const mixes = everyMix();
	const own = [10, 11].flatMap((on) =>
		mixes.map((mix) => [accepted(domain.dayHours({ ...mix, day: day(on) }))]),
	);
	return STATUSES.flatMap((status) => {
		const previous = earlierEntriesFor(status, period(5));
		const plain = { ...span(10, 11), status, previous };
		return mixes.flatMap((usual) =>
			[[], ...own].flatMap((specialHours) => {
				const open = { ...plain, ...usual, specialHours };
				return [open, { ...open, cancelledDays: [day(11)] }];
			}),
		);
	});
}

function judged(each: domain.Span): string {
	const made = domain.spanning(each);
	if (made.ok) {
		compare(made.value, (today) => endedOn(each, today));
	}
	return reasonOf(made);
}

test("hasEnded agrees with the last minute of a span for every mix of hours", () => {
	ok("hasEnded" in domain);
	const spans = everySpan();
	strictEqual(spans.length, 42_780);
	deepStrictEqual(countsOf(spans, judged), {
		"start-repeated": 3_300,
		accepted: 39_480,
	});
});

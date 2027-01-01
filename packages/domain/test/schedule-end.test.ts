import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import {
	accepted,
	at,
	basic,
	day,
	earlierEntriesFor,
	held,
	key,
	moment,
	period,
	span,
	spanned,
} from "./schedule-values.ts";

const OTHERS: readonly domain.Status[] = [
	"scheduled",
	"cancelled",
	"rescheduled",
	"movedOnline",
];

function listed(...occurrences: domain.Occurrence[]): domain.Dated {
	const made = domain.dated(occurrences);
	ok(made.ok);
	return made.value;
}

test("hasEnded waits until the last day of a schedule has passed", () => {
	ok("hasEnded" in domain);
	const night = listed(held(20_810, at(25, 30)));
	const both = listed(held(20_810, at(19)), held(20_805, at(19)));
	const run = spanned(span(20_800, 20_810, [20_809]));
	for (const schedule of [night, both, run]) {
		strictEqual(domain.hasEnded(schedule, day(20_806)), false);
		strictEqual(domain.hasEnded(schedule, day(20_810)), false);
		strictEqual(domain.hasEnded(schedule, day(20_811)), true);
	}
});

function once(on: number, status: domain.Status): domain.Occurrence {
	const now = { ...moment(on, 19), key: key(`on-${on}`), status };
	const previous = earlierEntriesFor(status, moment(20_700));
	return accepted(domain.occurrence({ ...basic, ...now, previous }));
}

test("hasEnded keeps a postponed entry for 90 days from its first day", () => {
	ok("hasEnded" in domain);
	const one = listed(once(20_800, "postponed"));
	const week = spanned({ ...span(20_800, 20_806), status: "postponed" });
	const year = spanned({ ...span(20_800, 21_164), status: "postponed" });
	for (const schedule of [one, week, year]) {
		strictEqual(domain.hasEnded(schedule, day(20_801)), false);
		strictEqual(domain.hasEnded(schedule, day(20_889)), false);
		strictEqual(domain.hasEnded(schedule, day(20_890)), true);
		strictEqual(domain.hasEnded(schedule, day(20_891)), true);
	}
	const mixed = listed(once(20_800, "postponed"), once(20_850, "scheduled"));
	strictEqual(domain.hasEnded(mixed, day(20_851)), false);
	strictEqual(domain.hasEnded(mixed, day(20_890)), true);
});

test("hasEnded waits only until the last day for every other status", () => {
	ok("hasEnded" in domain);
	for (const status of OTHERS) {
		const previous = earlierEntriesFor(status, period(20_700));
		const one = listed(once(20_806, status));
		const week = spanned({ ...span(20_800, 20_806), previous, status });
		for (const schedule of [one, week]) {
			strictEqual(domain.hasEnded(schedule, day(20_806)), false);
			strictEqual(domain.hasEnded(schedule, day(20_807)), true);
		}
	}
});

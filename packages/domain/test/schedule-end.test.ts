import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, day, held, span, spanned } from "./schedule-values.ts";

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

import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, day, span } from "./schedule-values.ts";
import { event, lasting, listed, once } from "./view-values.ts";

function changedDays(schedule: domain.Schedule): unknown[] {
	const events = [event("a", schedule)];
	const entries = domain.changedEntries(events, between(10, 19));
	return entries.map(({ day: first, lastDay }) => [first, lastDay]);
}

test("the changes view joins the cancelled days of a run without Map.groupBy", (context) => {
	ok("changedEntries" in domain);
	const { mock } = context.mock.method(Map, "groupBy");
	const cancelledDays = [day(12), day(13), day(16)];
	const run = lasting(span(10, 19), { cancelledDays });
	deepStrictEqual(changedDays(run), [
		[12, 13],
		[16, undefined],
	]);
	strictEqual(mock.callCount(), 0);
});

test("the changes view joins the cancelled shows of a list without Map.groupBy", (context) => {
	ok("changedEntries" in domain);
	const { mock } = context.mock.method(Map, "groupBy");
	const off = { status: "cancelled" } as const;
	const list = listed(once(12, off), once(13, off), once(14), once(16, off));
	deepStrictEqual(changedDays(list), [
		[12, 13],
		[16, undefined],
	]);
	strictEqual(mock.callCount(), 0);
});

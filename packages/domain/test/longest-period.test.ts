import { ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { accepted, between, day } from "./schedule-values.ts";

const LAST = 3659;

function cost(work: () => unknown): number {
	const samples = Array.from({ length: 5 }, () => {
		const before = process.threadCpuUsage();
		work();
		const { user, system } = process.threadCpuUsage(before);
		return user + system;
	});
	return Math.min(...samples);
}

function takesLessThanTenPasses(work: () => unknown): void {
	const period = between(0, LAST);
	const unstated = { ...between(0, 0), days: [] };
	const table = accepted(domain.publicHolidays(unstated));
	const weekends = [{ kind: "weekend" }] as const;
	const limit = 10 * cost(() => domain.selectDays(weekends, period, table));
	const spent = cost(work);
	ok(spent < limit, `${spent} of ${limit} microseconds`);
}

test("describeDays takes less time than ten passes over the longest period", () => {
	ok("describeDays" in domain);
	const everySecond = Array.from({ length: 1830 }, (_, index) =>
		day(index * 2),
	);
	const period = between(0, LAST);
	takesLessThanTenPasses(() => domain.describeDays(everySecond, period));
});

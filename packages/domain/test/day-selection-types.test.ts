import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { check, domain, withoutError } from "./type-check.ts";

const HOLIDAYS = "d.DayRange & { readonly days: readonly d.DayNumber[] }";
const DATE = "{ readonly month: number; readonly day: number }";
const YEARLY = 'Extract<d.DaySelector, { readonly kind: "yearly" }>';

const PLAIN_OBJECTS = [
	`(held: ${HOLIDAYS}): d.PublicHolidays => held`,
	`(held: ${HOLIDAYS}): Parameters<typeof d.selectDays>[2] => held`,
	`(held: ${DATE}): d.MonthDay => held`,
	`(held: ${DATE}): ${YEARLY}["first"] => held`,
	`(held: ${DATE}): ${YEARLY}["last"] => held`,
];

test("the type check finds every field of both types in a plain object", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		"type Fields<Fact> = Pick<Fact, keyof Fact & string>;",
		`export const table = (held: d.PublicHolidays): ${HOLIDAYS} => held;`,
		`export const rows = (held: ${HOLIDAYS}): Fields<d.PublicHolidays> => held;`,
		`export const date = (held: d.MonthDay): ${DATE} => held;`,
		`export const parts = (held: ${DATE}): Fields<d.MonthDay> => held;`,
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses plain objects as holidays and as a yearly date", () => {
	deepStrictEqual(withoutError(PLAIN_OBJECTS, "TS2322"), []);
});

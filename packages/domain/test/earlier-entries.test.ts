import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import {
	at,
	basic,
	day,
	key,
	moment,
	period,
	span,
} from "./schedule-values.ts";

const evening = {
	...basic,
	key: key("evening"),
	day: day(20_834),
	start: at(19),
};

test("occurrence keeps its earlier moments in the given order", () => {
	ok("occurrence" in domain);
	const previous = [moment(20_841, 19), moment(20_827), moment(20_855, 10)];
	const noted = previous.map((each) => ({ ...each, note: "left out" }));
	const made = domain.occurrence({ ...evening, previous: noted });
	deepStrictEqual(made, { ok: true, value: { ...evening, previous } });
	const none = domain.occurrence(evening);
	deepStrictEqual(none, { ok: true, value: { ...evening, previous: [] } });
});

const week = span(20_800, 20_806);

test("spanning keeps its earlier periods in the given order", () => {
	ok("spanning" in domain);
	const previous = [
		period(20_810, 20_816),
		period(undefined, 20_799),
		period(20_790),
		period(20_795, 20_795),
	];
	const noted = previous.map((each) => ({ ...each, note: "left out" }));
	const made = domain.spanning({ ...week, previous: noted });
	const value = { kind: "spanned", ...week, previous };
	deepStrictEqual(made, { ok: true, value });
});

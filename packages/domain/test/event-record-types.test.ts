import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
	acceptedOmissions,
	acceptedPlainValues,
	check,
	domain,
	type Part,
	withoutError,
} from "./type-check.ts";

const FACTS: Part[] = [
	["d.EventFields", "id", "string", "undefined"],
	["d.EventFields", "name", "string", "undefined"],
	["d.EventFields", "aliases", "readonly string[]", "undefined"],
	["d.EventFields", "readings", "readonly d.Line[]", "undefined"],
	["d.EventFields", "categories", "readonly d.Category[]", "undefined"],
	["d.EventFields", "schedule", "d.Span", "undefined"],
	["d.EventFields", "hoursNote", "string"],
	["d.EventFields", "attendance", "d.Venue", "undefined"],
	["d.EventFields", "price", "d.PriceFields"],
	["d.EventFields", "booking", "d.BookingFields"],
	["d.EventFields", "organizers", "readonly string[]", "undefined"],
	["d.EventFields", "officialPage", "string", "undefined"],
	["d.EventFields", "description", "d.Line"],
	["d.EventFields", "image", "d.WebAddress"],
	["d.EventFields", "series", "d.EventId"],
	["d.EventFields", "sources", "readonly d.Source[]", "undefined"],
];

test("the type check accepts a record as the facts that it joins", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		"export const facts = (held: d.EventRecord): d.EventFields => held;",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses a plain or a missing fact of an event", () => {
	deepStrictEqual(acceptedPlainValues(FACTS), []);
	deepStrictEqual(acceptedOmissions(FACTS), []);
});

test("the type check refuses unchecked facts as a record", () => {
	const unchecked = "(held: d.EventFields): d.EventRecord => held";
	deepStrictEqual(withoutError([unchecked], "TS2322"), []);
});

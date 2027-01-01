import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { civilDate } from "@event/domain";
import { sampleEvents } from "@event/samples";
import * as application from "../src/index.ts";
import { contentOf } from "./editions.ts";

test("an event stands in the month of each of its days", () => {
	ok("editionContent" in application);
	const three = ["w1x6s2t7n8ep", "n0y8t5h3wcq7", "2h7zv3c8qmxt"];
	const events = sampleEvents().filter(({ id }) => three.includes(id));
	const content = contentOf(events);
	ok("months" in content);
	deepStrictEqual(
		content.months.map(({ first, rows }) => [
			civilDate(first),
			...rows.map(({ name }) => name),
		]),
		[
			[
				{ year: 2027, month: 1, day: 1 },
				"文具の小さな店「つきよの机」",
				"朗読と音楽の夜「灯台守の手紙」",
				"新春こども縁日",
			],
			[{ year: 2027, month: 2, day: 1 }, "朗読と音楽の夜「灯台守の手紙」"],
		],
	);
});

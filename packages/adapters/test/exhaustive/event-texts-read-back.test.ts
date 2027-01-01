import { deepStrictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { readerOf } from "../event-texts-reader.ts";
import { between, on } from "../event-texts-values.ts";

test("the reader refuses a text that fits no day or two days", () => {
	const read = readerOf(between("2027-01-09", "2028-01-09"));
	const clear: [text: string, dates: string[]][] = [
		["", []],
		["2027年1月12日（火）、2027年1月11日（月）", ["2027-01-11", "2027-01-12"]],
		["2027年1月30日・2月1日", ["2027-01-30", "2027-02-01"]],
		["1月30日〜2月1日", ["2027-01-30", "2027-01-31", "2027-02-01"]],
	];
	for (const [text, dates] of clear) {
		deepStrictEqual(read(text), dates.map(on));
	}
	const unclear = [
		"1月9日（土）",
		"2月30日",
		"2027年1月11日（火）",
		"2027年1月12日（火）〜1月11日（月）",
		"2027年1月11日（月）・12日（火）・13日（水）",
		"毎週月曜日",
	];
	for (const text of unclear) {
		throws(() => read(text));
	}
});

import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const BASE = "\u6771";
const SPACE = " ";
const JOINER = "\u200D";
const BRAILLE_BLANK = "\u2800";
const SELECTOR = "\uFE0F";
const MARK = "\u20DD";
const CONTROL = "\n";

const SIGNS = [BASE, SPACE, JOINER, BRAILLE_BLANK, SELECTOR, MARK, CONTROL];
const BLANKS = [SPACE, JOINER, BRAILLE_BLANK];
const NEVER_AFTER = new Map<string, readonly (string | undefined)[]>([
	[MARK, [undefined]],
	[SELECTOR, [undefined, SPACE, JOINER, SELECTOR]],
	[JOINER, [JOINER]],
]);

function shapes(length: number): string[][] {
	return length === 0
		? [[]]
		: shapes(length - 1).flatMap((shape) =>
				SIGNS.map((sign) => [...shape, sign]),
			);
}

function expected(shape: readonly string[]): string {
	const [first = "", last = first] = [shape[0], shape.at(-1)];
	if (shape.length === 0) {
		return "empty";
	}
	if (shape.includes(CONTROL)) {
		return "forbidden-character";
	}
	if (BLANKS.includes(first) || BLANKS.includes(last)) {
		return "blank-edge";
	}
	const orphan = shape.some((sign, at) =>
		NEVER_AFTER.get(sign)?.includes(shape[at - 1]),
	);
	return orphan ? "orphan-mark" : "accepted";
}

function found(text: string): string {
	const made = domain.line(text);
	return made.ok ? "accepted" : made.reason;
}

test("line judges every arrangement of up to five signs", () => {
	ok("line" in domain);
	const all = [0, 1, 2, 3, 4, 5].flatMap(shapes);
	strictEqual(all.length, 19_608);
	const wrong = all.filter(
		(shape) => found(shape.join("")) !== expected(shape),
	);
	deepStrictEqual(wrong, []);
});

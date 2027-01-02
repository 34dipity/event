import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const ACCENT = "\u0301";
const VOICED_MARK = "\u3099";
const LETTERS: ReadonlyMap<string, string> = new Map([
	["カ", "か"],
	["髙", "高"],
	["1", "1"],
	["C", "c"],
]);
const OTHER_SIGNS = [ACCENT, VOICED_MARK, "ヽ", "-", "ー", "+", "★"];
const SIGNS = [...LETTERS.keys(), ...OTHER_SIGNS];

function texts(length: number): string[] {
	return length === 0
		? [""]
		: texts(length - 1).flatMap((text) => SIGNS.map((sign) => text + sign));
}

function isDash(group: string): boolean {
	return group === "-" || group === "ー";
}

function groupsOf(text: string): string[] {
	const groups = [""];
	for (const sign of text) {
		const last = groups.pop() ?? "";
		if (sign === ACCENT || (isDash(sign) && isDash(last))) {
			groups.push(last);
		} else if (sign === VOICED_MARK) {
			groups.push(last + sign);
		} else if (sign === "ヽ") {
			groups.push(last, last[0] === "カ" ? "カ" : "★");
		} else {
			groups.push(last, sign);
		}
	}
	return groups;
}

function keptSign(groups: readonly string[], place: number): string {
	const [group = "", after = ""] = groups.slice(place);
	const before = groups[place - 1] ?? "";
	if (isDash(group[0] ?? "")) {
		const inNumber = before === "1" && isDash(group) && after[0] === "1";
		return before[0] === "カ" || inNumber ? "-" : "";
	}
	const letter = groups.slice(0, place).findLast((each) => each !== "+");
	return group[0] === "+" && letter === "C" ? "+" : "";
}

function foldOf(groups: readonly string[], place: number): string {
	const [base = "", ...marks] = groups[place] ?? "";
	const fold = LETTERS.get(base) ?? keptSign(groups, place);
	return fold === "" ? "" : fold + marks.join("");
}

test("foldedText agrees with a model of groups on every short text", () => {
	ok("foldedText" in domain);
	const written = [0, 1, 2, 3, 4, 5].flatMap(texts);
	strictEqual(written.length, 177_156);
	const wrong = written.filter((text) => {
		const groups = groupsOf(text);
		const folds = groups.map((_, place) => foldOf(groups, place));
		return domain.foldedText(text) !== folds.join("").normalize("NFC");
	});
	deepStrictEqual(wrong.slice(0, 20), []);
});

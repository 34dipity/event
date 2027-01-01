import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

function texts(signs: string, longest: number): string[] {
	return longest === 0
		? [""]
		: [
				"",
				...texts(signs, longest - 1).flatMap((text) =>
					Array.from(signs, (sign) => text + sign),
				),
			];
}

function standsAt(text: string, word: string, start: number): boolean {
	return text.slice(start, start + word.length) === word;
}

function standsInside(text: string, word: string): boolean {
	return Array.from(text).some((_, start) => {
		const followsEast = start > 0 && standsAt(text, "東", start - 1);
		const excluded = followsEast && standsAt(word, "京都", 0);
		return standsAt(text, word, start) && !excluded;
	});
}

const LISTS = texts("東京都|", 6).map((list) => list.split("|"));
const WORDS = texts("東京都", 4).slice(1);

test("findsEvery finds a word where a scan of every place of each text finds it", () => {
	ok("findsEvery" in domain);
	strictEqual(LISTS.length * WORDS.length, 5_461 * 120);
	const folds = WORDS.map((word) => domain.foldedText(word));
	const wrong = LISTS.flatMap((list) => {
		const text = domain.searchText(list, []);
		const missed = folds.filter((word) => {
			const found = list.some((each) => standsInside(each, word));
			return domain.findsEvery(text, [word]) !== found;
		});
		return missed.map((word) => `${list.join("|")} ${word}`);
	});
	deepStrictEqual(wrong.slice(0, 20), []);
});

test("findsEvery finds a word in area names where one of them starts with it", () => {
	ok("findsEvery" in domain);
	const folds = WORDS.map((word) => domain.foldedText(word));
	const wrong = LISTS.flatMap((list) => {
		const text = domain.searchText([], list);
		const missed = folds.filter((word) => {
			const found = list.some((each) => standsAt(each, word, 0));
			return domain.findsEvery(text, [word]) !== found;
		});
		return missed.map((word) => `${list.join("|")} ${word}`);
	});
	deepStrictEqual(wrong.slice(0, 20), []);
});

import { deepStrictEqual, match, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, oneof, property, string } from "fast-check";
import * as domain from "../src/index.ts";
import { writtenNames } from "./arbitrary-name.ts";

test("foldedText keeps the fold of any text in a second fold", async () => {
	ok("foldedText" in domain);
	const texts = oneof(string({ unit: "binary" }), writtenNames);
	const check = (text: string): void => {
		const fold = domain.foldedText(text);
		strictEqual(domain.foldedText(fold), fold);
		match(fold, /^[^\s\p{White_Space}]*$/u);
	};
	await assert(property(texts, check), { numRuns: 5000 });
});

test("foldedText gives the composed and the decomposed form of a text one fold", async () => {
	ok("foldedText" in domain);
	const texts = oneof(string({ unit: "binary" }), writtenNames);
	const check = (text: string): void => {
		const fold = domain.foldedText(text);
		strictEqual(domain.foldedText(text.normalize("NFC")), fold);
		strictEqual(domain.foldedText(text.normalize("NFD")), fold);
	};
	await assert(property(texts, check), { numRuns: 5000 });
});

const SHAPES = [
	"ＨＯＳＨＩ×MATSURI",
	"ゆるソラ△",
	"ホシ★マツリ",
	"ヱヴリデヰ祭",
	"髙月屋",
	"キヤラメル市",
	"Café Étoile",
	"Re:スタート",
];

function partsOf(text: string): string[] {
	const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
	const starts = Array.from(segmenter.segment(text), ({ index }) => index);
	return starts.flatMap((start) =>
		[...starts, text.length]
			.filter((end) => end > start)
			.map((end) => text.slice(start, end)),
	);
}

test("foldedText puts the fold of each part of a name into the fold of the name", async () => {
	ok("foldedText" in domain);
	const check = (name: string): void => {
		const fold = domain.foldedText(name);
		const lost = partsOf(name).filter(
			(part) => !fold.includes(domain.foldedText(part)),
		);
		deepStrictEqual(lost, []);
	};
	const examples = SHAPES.map((name): [string] => [name]);
	await assert(property(writtenNames, check), { numRuns: 2000, examples });
});

test("findsEvery finds a name by the keywords of each part of the name", async () => {
	ok("findsEvery" in domain);
	const check = (name: string): void => {
		const text = domain.searchText([name], []);
		const lost = partsOf(name).filter(
			(part) => !domain.findsEvery(text, domain.keywords(part)),
		);
		deepStrictEqual(lost, []);
	};
	const examples = SHAPES.map((name): [string] => [name]);
	await assert(property(writtenNames, check), { numRuns: 2000, examples });
});

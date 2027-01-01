import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const CODE_UNITS = 65_536;
const LONGEST = 64;
const WORD_UNITS = new Set("0123456789abcdefghijklmnopqrstuvwxyz");

function isWords(text: string): boolean {
	let known = text.length >= 1 && text.length <= LONGEST;
	for (let index = 0; known && index < text.length; index += 1) {
		const unit = text.charAt(index);
		known = WORD_UNITS.has(unit) || unit === "-";
	}
	return known && !text.startsWith("-") && !text.endsWith("-");
}

const readers = [domain.sourceId, domain.seriesKey];

function agrees(text: string): void {
	const expected = isWords(text) ? text : undefined;
	for (const reader of readers) {
		if (reader(text) !== expected) {
			ok(false, `${JSON.stringify(text)} gives ${reader(text)}`);
		}
	}
}

const PLACES = [
	{ length: 1, positions: [0] },
	{ length: 2, positions: [0, 1] },
	{ length: 3, positions: [0, 1, 2] },
	{ length: 4, positions: [0, 1, 2, 3] },
	{ length: LONGEST, positions: [0, 1, 31, 62, 63] },
];

test("sourceId and seriesKey judge every code unit at the ends and inside", () => {
	ok("sourceId" in domain);
	let judged = 0;
	for (const { length, positions } of PLACES) {
		for (const position of positions) {
			const before = "a".repeat(position);
			const after = "a".repeat(length - position - 1);
			for (let unit = 0; unit < CODE_UNITS; unit += 1) {
				agrees(before + String.fromCharCode(unit) + after);
				judged += 1;
			}
		}
	}
	strictEqual(judged, 15 * CODE_UNITS);
});

test("sourceId and seriesKey judge every short text and every length", () => {
	ok("seriesKey" in domain);
	const units = ["a", "9", "-", "A", "\n"];
	let texts = [""];
	let judged = 0;
	for (let length = 1; length <= 7; length += 1) {
		texts = texts.flatMap((text) => units.map((unit) => text + unit));
		for (const text of texts) {
			agrees(text);
		}
		judged += texts.length;
	}
	strictEqual(judged, 97_655);
	agrees("");
	for (let length = 0; length <= 70; length += 1) {
		for (const unit of ["a", "-"]) {
			agrees("a".repeat(length) + unit);
			agrees(unit + "a".repeat(length));
			agrees(`a${unit.repeat(length)}a`);
		}
	}
});

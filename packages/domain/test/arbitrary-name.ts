import {
	type Arbitrary,
	constantFrom,
	integer,
	oneof,
	string,
	tuple,
} from "fast-check";

const LATIN_AND_ACCENTS = [0x0020, 0x036f] as const;
const LATIN_WITH_ACCENTS = [0x1e00, 0x1eff] as const;
const PUNCTUATION = [0x2000, 0x206f] as const;
const KANA = [0x3000, 0x30ff] as const;
const SMALL_KANA = [0x31f0, 0x31ff] as const;
const ENCLOSED_KANJI = [0x3220, 0x325f] as const;
const SQUARED_WORDS = [0x3280, 0x33ff] as const;
const KANJI = [0x4e00, 0x9fff] as const;
const KANJI_FOR_COMPATIBILITY = [0xf900, 0xfaff] as const;
const SELECTORS = [0xfe00, 0xfe0f] as const;
const FULL_AND_HALF_WIDTH = [0xff01, 0xff9f] as const;

const BLOCKS = [
	LATIN_AND_ACCENTS,
	LATIN_WITH_ACCENTS,
	PUNCTUATION,
	KANA,
	SMALL_KANA,
	ENCLOSED_KANJI,
	SQUARED_WORDS,
	KANJI,
	KANJI_FOR_COMPATIBILITY,
	SELECTORS,
	FULL_AND_HALF_WIDTH,
];
const FREQUENT = Array.from("カかﾞ゛ゝヾ髙齋1C-ーｰ〜+#★™ \u3000\n\u3099\u0301");

const anySign = oneof(
	...BLOCKS.map(([min, max]) =>
		integer({ min, max }).map((point) => String.fromCodePoint(point)),
	),
);
const kana = integer({ min: 0x3041, max: 0x30fa }).map((point) =>
	String.fromCodePoint(point),
);
const iterationMarks = string({
	unit: constantFrom("ゝ", "ゞ", "ヽ", "ヾ"),
	minLength: 1,
	maxLength: 2,
});
const repeatedKana = tuple(kana, iterationMarks).map(
	([letter, marks]) => letter + marks,
);
const sign = oneof(anySign, constantFrom(...FREQUENT), repeatedKana);

export const writtenNames: Arbitrary<string> = string({
	unit: sign,
	maxLength: 12,
});

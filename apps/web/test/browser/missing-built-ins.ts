type NamesByHolder = Readonly<Record<string, string>>;

const EDITIONS: Readonly<Record<string, NamesByHolder>> = {
	ES2022: { Intl: "Segmenter" },
	ES2023: {
		"Array.prototype": "toReversed toSorted toSpliced with",
		"Intl.NumberFormat.prototype": "formatRange formatRangeToParts",
		"Intl.PluralRules.prototype": "selectRange",
		"TypedArray.prototype": "toReversed toSorted with",
	},
	ES2024: {
		"ArrayBuffer.prototype": `
			detached maxByteLength resizable resize transfer transferToFixedLength`,
		Atomics: "waitAsync",
		Map: "groupBy",
		Object: "groupBy",
		Promise: "withResolvers",
		"RegExp.prototype": "unicodeSets",
		"String.prototype": "isWellFormed toWellFormed",
	},
};

export const MISSING_BUILT_INS: readonly string[] = Object.values(
	EDITIONS,
).flatMap((holders) =>
	Object.entries(holders).flatMap(([holder, names]) =>
		names
			.trim()
			.split(/\s+/)
			.map((name) => `${holder} ${name}`),
	),
);

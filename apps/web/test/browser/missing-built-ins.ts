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
	ES2025: {
		globalThis: "Float16Array Iterator",
		"DataView.prototype": "getFloat16 setFloat16",
		Intl: "DurationFormat",
		Iterator: "from",
		"Iterator.prototype": `
			drop every filter find flatMap forEach map reduce some take toArray`,
		Math: "f16round",
		Promise: "try",
		RegExp: "escape",
		"Set.prototype": `
			difference intersection isDisjointFrom isSubsetOf isSupersetOf
			symmetricDifference union`,
	},
	ES2026: {
		Array: "fromAsync",
		Error: "isError",
		"Intl.Locale.prototype": `
			firstDayOfWeek getCalendars getCollations getHourCycles
			getNumberingSystems getTextInfo getTimeZones getWeekInfo variants`,
		Iterator: "concat",
		JSON: "isRawJSON rawJSON",
		"Map.prototype": "getOrInsert getOrInsertComputed",
		Math: "sumPrecise",
		Uint8Array: "fromBase64 fromHex",
		"Uint8Array.prototype": "setFromBase64 setFromHex toBase64 toHex",
		"WeakMap.prototype": "getOrInsert getOrInsertComputed",
	},
	ES2027: {
		globalThis: "AsyncDisposableStack DisposableStack SuppressedError Temporal",
		"AsyncIterator.prototype": "Symbol.asyncDispose",
		Atomics: "pause",
		"Date.prototype": "toTemporalInstant",
		Iterator: "zip zipKeyed",
		"Iterator.prototype": "Symbol.dispose includes join",
	},
	proposals: { Error: "captureStackTrace" },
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

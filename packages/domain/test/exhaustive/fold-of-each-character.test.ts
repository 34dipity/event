import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const ASSIGNED = Array.from({ length: 0x11_0000 }, (_, point) =>
	String.fromCodePoint(point),
).filter((sign) => /^\P{Cn}$/u.test(sign));

function shown(signs: readonly string[]): string[] {
	return signs.map((sign) => `U+${sign.codePointAt(0)?.toString(16)}`);
}

test("foldedText keeps the fold of every assigned character in a second fold", () => {
	ok("foldedText" in domain);
	ok(ASSIGNED.length > 290_000);
	const changed = ASSIGNED.filter((sign) => {
		const fold = domain.foldedText(sign);
		return domain.foldedText(fold) !== fold;
	});
	deepStrictEqual(shown(changed.slice(0, 20)), []);
});

test("foldedText starts each fold with a letter or a digit and holds no blank", () => {
	ok("foldedText" in domain);
	const letters = /^(?:[\p{L}\p{N}][-+#\p{L}\p{N}\p{M}]*)?$/u;
	const wrong = ASSIGNED.filter((sign) => {
		const fold = domain.foldedText(sign);
		return !letters.test(fold) || /\s|\p{White_Space}/u.test(fold);
	});
	deepStrictEqual(shown(wrong.slice(0, 20)), []);
});

test("foldedText merges letters across a dropped sign in Hangul and Kirat Rai alone", () => {
	ok("foldedText" in domain);
	const merged = ASSIGNED.filter((sign) => {
		const letters = Array.from(sign.normalize("NFD"));
		const start = letters.slice(0, -1).join("");
		const fold = domain.foldedText(`${start}★${letters.at(-1)}`);
		return !fold.includes(domain.foldedText(start));
	});
	const others = merged.filter((sign) => !/^\p{Script=Hangul}$/u.test(sign));
	strictEqual(merged.length - others.length, 11_172);
	deepStrictEqual(shown(others), ["U+16d68", "U+16d69", "U+16d6a"]);
});

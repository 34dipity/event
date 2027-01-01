import { deepStrictEqual, ok } from "node:assert/strict";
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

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

function lettersOf(sign: string): string[] {
	return Array.from(sign.normalize("NFKD"));
}

test("foldedText merges two graphemes without a sign between them in Hangul alone", () => {
	ok("foldedText" in domain);
	const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
	const endings = Map.groupBy(ASSIGNED, (sign) => lettersOf(sign).at(-1));
	const beginnings = Map.groupBy(ASSIGNED, (sign) => lettersOf(sign).at(0));
	const joints = ASSIGNED.map((sign) => Array.from(sign.normalize("NFD")))
		.filter((letters) => letters.length > 1)
		.map((letters) => letters.slice(-2).join(""));
	const neighbors = [...new Set(joints)].flatMap((joint) => {
		const [ending, beginning] = Array.from(joint);
		const followers = beginnings.get(beginning) ?? [];
		return (endings.get(ending) ?? []).flatMap((sign) =>
			followers.map((follower) => [sign, follower] as const),
		);
	});
	const merged = neighbors.filter(([sign, follower]) => {
		const graphemes = Array.from(segmenter.segment(sign + follower));
		const fold = domain.foldedText(sign + follower);
		const kept = [sign, follower].map(domain.foldedText);
		return graphemes.length > 1 && !kept.every((part) => fold.includes(part));
	});
	const hangul = /^\p{Script=Hangul}$/u;
	const others = merged.flat().filter((sign) => !hangul.test(sign));
	strictEqual(merged.length, 12_021);
	deepStrictEqual(shown(others), []);
});

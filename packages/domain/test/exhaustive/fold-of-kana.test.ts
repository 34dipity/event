import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const WRITTEN_IN_KANA =
	/^(?![ゝゞヽヾ])[\p{Script=Hiragana}\p{Script=Katakana}]$/u;
const KANA = Array.from({ length: 0x11_0000 }, (_, point) =>
	String.fromCodePoint(point),
).filter((sign) => WRITTEN_IN_KANA.test(sign));

test("foldedText joins the kana that a collator joins and three old kana besides", () => {
	ok("foldedText" in domain);
	ok(KANA.length > 690);
	const { compare } = new Intl.Collator("ja", { sensitivity: "accent" });
	const folds = new Map(KANA.map((sign) => [sign, domain.foldedText(sign)]));
	const disagreements = KANA.flatMap((left) =>
		KANA.filter((right) => {
			const joined = folds.get(left) === folds.get(right);
			return joined !== (compare(left, right) === 0);
		}).map((right) => `${folds.get(left)}${folds.get(right)}`),
	);
	deepStrictEqual(new Set(disagreements), new Set(["いい", "ええ", "おお"]));
});

const PLAIN = "うかきくけこさしすせそたちつてとはひふへほはひふへほ";
const VOICED = "ゔがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ";
const NEVER_REPEATED = /[-𛀀𛄠𛄡\p{Lm}]/u;

function repetitionsOf(fold: string): readonly [plain: string, voiced: string] {
	const last = Array.from(fold).findLast((sign) => sign !== "\u3099") ?? "";
	if (NEVER_REPEATED.test(last)) {
		return ["", ""];
	}
	const plain = PLAIN[VOICED.indexOf(last)] ?? last;
	return [plain, VOICED[PLAIN.indexOf(plain)] ?? `${plain}\u3099`];
}

test("foldedText agrees with a model of the four iteration marks behind every kana", () => {
	ok("foldedText" in domain);
	ok(KANA.length > 690);
	const wrong = KANA.flatMap((sign) => {
		const fold = domain.foldedText(sign);
		const [plain, voiced] = repetitionsOf(fold);
		const readings = [
			["ゝ", plain],
			["ヽ", plain],
			["ゞ", voiced],
			["ヾ", voiced],
		] as const;
		return readings
			.filter(([mark, kana]) => domain.foldedText(sign + mark) !== fold + kana)
			.map(([mark]) => sign + mark);
	});
	deepStrictEqual(wrong, []);
});

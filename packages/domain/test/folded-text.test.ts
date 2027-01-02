import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("foldedText joins the widths, the cases, and the compositions of a letter", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["", ""],
		["star2027", "star2027"],
		["STAR2027", "star2027"],
		["Ｓｔａｒ２０２７", "star2027"],
		["𝐒𝕋ᴬR", "star"],
		["ﬁ①Ⅳ℡㍿", "fi1ivtel株式会社"],
		["がぱ", "がぱ"],
		["か\u3099は\u309A", "がぱ"],
		["\uFA19社", "神社"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText drops the accents of a letter and keeps every other mark", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["Café", "cafe"],
		["ŌSAKA", "osaka"],
		["ｅ\u0300", "e"],
		["e\u036F", "e"],
		["e\u0302\u0301", "e"],
		["İ", "i"],
		["e\u0371", "e\u0371"],
		["か\u0301", "か"],
		["か\u0301\u3099", "が"],
		["か\u309A", "か\u309A"],
		["\u0E01\u0E48", "\u0E01\u0E48"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText gives a katakana the form of its hiragana", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["アイウエオカキクケコ", "あいうえおかきくけこ"],
		["サシスセソタチツテト", "さしすせそたちつてと"],
		["ナニヌネノハヒフヘホ", "なにぬねのはひふへほ"],
		["マミムメモヤユヨ", "まみむめもやゆよ"],
		["ラリルレロワン", "らりるれろわん"],
		["ガギグゲゴザジズゼゾ", "がぎぐげござじずぜぞ"],
		["ダヂヅデドバビブベボ", "だぢづでどばびぶべぼ"],
		["パピプペポヴカ\u309A", "ぱぴぷぺぽゔか\u309A"],
		["ﾎｼｿﾞﾗﾊﾟﾝﾀﾞ㌔㋐", "ほしぞらぱんだきろあ"],
		["ヽヾ𛄢", "𛄟"],
		["ほしゾラの市", "ほしぞらの市"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText gives a small kana the form of its large kana", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["ぁぃぅぇぉゕゖっゃゅょゎ", "あいうえおかけつやゆよわ"],
		["ァィゥェォヵヶッャュョヮ", "あいうえおかけつやゆよわ"],
		["ㇰㇱㇲㇳㇴㇵㇶㇷ", "くしすとぬはひふ"],
		["ㇸㇹㇺㇻㇼㇽㇾㇿ", "へほむらりるれろ"],
		["ㇷ\u309Aｯｮ", "ぷつよ"],
		["𛄲𛅕𛅧", "ここん"],
		["ホシミャ", "ほしみや"],
		["ホシミヤ", "ほしみや"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText gives an old kana the form of its modern kana", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["ゐゑを", "いえお"],
		["ヰヱヲ", "いえお"],
		["𛅐𛅑𛅒", "いえお"],
		["𛅤𛅥𛅦", "いえお"],
		["ヸヹヺ", "い\u3099え\u3099お\u3099"],
		["ヱヴリデヰ", "えゔりでい"],
		["ﾎｼｦみる", "ほしおみる"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText writes an iteration mark as the kana that it repeats", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["みすゞ", "みすず"],
		["こゝろ", "こころ"],
		["づゝ", "づつ"],
		["ばゞ", "ばば"],
		["イスヾ", "いすず"],
		["ｽヽﾞ", "すず"],
		["は\u3099ヽ\u309A", "ばぱ"],
		["ソヽラゞ", "そそらら\u3099"],
		["ッヽヰゝ㋐ゝ", "つついいああ"],
		["𛀚ゝ𛄢ヽ", "𛀚𛀚𛄟𛄟"],
		["すゝゝゝ", "すすすす"],
		["すゞゝす\u3099ゝゞ", "すずすずすず"],
		["こゝろのすゝき", "こころのすすき"],
		["すゝーのほゞ－", "すす-のほぼ-"],
		["か\uFE00ゝ", "かか"],
		["はゝ\u309Aゝ", "はぱは"],
		["かゝ\uFE00ゝ", "かかか"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText drops an iteration mark without a kana directly before it", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["ゝ", ""],
		["ゝろ", "ろ"],
		["ゞゝろ", "ろ"],
		["カ！ゝ", "か"],
		["カ！ゝゞ", "か"],
		["カ\u200Bゝ", "か"],
		["カ ゞ", "か"],
		["カーゞ", "か-"],
		["すゝ ゝ", "すす"],
		["すゝ！ゞ", "すす"],
		["星ゞ", "星"],
		["Ａヽ", "a"],
		["𛀀ヽ", "𛀀"],
		["ゝー", ""],
		["1ゝ-2", "12"],
		["Cゝ+", "c"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText gives the last sigma of a word the form of every other sigma", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["\u03A3", "\u03C3"],
		["\u03B1\u03C2", "\u03B1\u03C3"],
		["\u0391\u03A3", "\u03B1\u03C3"],
		["\u0391\u03A3\u0391", "\u03B1\u03C3\u03B1"],
		["\u0391\u03A3 \u0391\u03A3", "\u03B1\u03C3\u03B1\u03C3"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText drops every sign, every blank, and every control character", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["★☆", ""],
		["星のマチ★めぐり", "星のまちめぐり"],
		["ＨＯＳＨＩ×MARKET", "hoshimarket"],
		["ゆるほし△", "ゆるほし"],
		["Re:ソラ", "reそら"],
		["「冬の市」、第２回。", "冬の市第2回"],
		["〜冬の市～", "冬の市"],
		["＃冬の市＠星見台＆森", "冬の市星見台森"],
		["冬の\u3000市 in 星見台", "冬の市in星見台"],
		["冬\t市\n\u2028\u2029", "冬市"],
		["冬\u200B市\uFEFF\u00AD", "冬市"],
		["葛\u{E0100}の市\uFE0F\u034F", "葛の市"],
		["\u3164冬\u115F市\u2800", "冬市"],
		["冬\u20DD市", "冬市"],
		["冬\uE000市\u0378\uD842", "冬市"],
		["\uD842𠮟", "叱"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText drops a mark behind a dropped sign and at the start of a text", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["か\u3099き", "がき"],
		["か★\u3099き", "かき"],
		["か\u309Bき", "かき"],
		["か\u02FF\u3099き", "かき"],
		["か\u200B\u309A\u3099き", "かき"],
		["\u0E01\u3000\u0E48", "\u0E01"],
		["\u3099\u309Aか", "か"],
		["\u0301\u3099か", "か"],
		["★\u3099", ""],
		["\u3099", ""],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText writes each dash behind a kana as the sign of a long vowel", () => {
	ok("foldedText" in domain);
	const typed = ["ー", "ｰ", "-", "－", "\u2010", "\u2011", "\u2012", "\u2013"];
	const printed = ["\u2014", "\u2015", "\u2212", "\uFE31", "\uFE58", "\uFE63"];
	for (const dash of [...typed, ...printed, "――", "ー-ー"]) {
		strictEqual(domain.foldedText(`スタ${dash}の市`), "すた-の市");
		strictEqual(domain.foldedText(`ソラガ${dash}`), "そらが-");
		strictEqual(domain.foldedText(`か\u309A${dash}`), "か\u309A-");
		strictEqual(domain.foldedText(`ミスヾ${dash}`), "みすず-");
		strictEqual(domain.foldedText(`𛀚${dash}`), "𛀚-");
		strictEqual(domain.foldedText(`か\uFE00${dash}`), "か-");
	}
});

test("foldedText drops a dash behind another sign and a wave behind a kana", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["ー", ""],
		["-星-", "星"],
		["POP-UP―市ー", "popup市"],
		["ソラ - 市", "そら市"],
		["ソラ★ー", "そら"],
		["ソラ〜ホシ", "そらほし"],
		["ソラ～ホシ~", "そらほし"],
		["ソラ〰ー", "そら"],
		["ソラ゠ホシ", "そらほし"],
		["𛀀ー", "𛀀"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText keeps one dash between two digits", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["1-2", "1-2"],
		["青葉町４\u201015―6", "青葉町4-15-6"],
		["１－２ー3", "1-2-3"],
		["9-0-9", "9-0-9"],
		["1--2", "1-2"],
		["1ー―2", "1-2"],
		["1-", "1"],
		["-2", "2"],
		["1 -2", "12"],
		["1- 2", "12"],
		["A-1", "a1"],
		["1-A", "1a"],
		["①-②", "1-2"],
		["❶-1-❷", "❶1❷"],
		["\u0661-1-\u0662", "\u06611\u0662"],
		["1〜2", "12"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText keeps a plus and a number sign behind a Latin letter alone", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["C++", "c++"],
		["Ｃ＃入門", "c#入門"],
		["Café＋", "cafe+"],
		["A+Z#Ə+", "a+z#ə+"],
		["A*B&C", "abc"],
		["C+#-+", "c+#"],
		["+C", "c"],
		["C +", "c"],
		["#星の市", "星の市"],
		["STAR ＃星の市", "star星の市"],
		["星+ソラ#", "星そら"],
		["\u03B1+", "\u03B1"],
		["1+1", "11"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText drops a trade mark sign instead of spelling its letters", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["ＨＯＳＨＩ™", "hoshi"],
		["HOSHI℠の市", "hoshiの市"],
		["HOSHI™とソラ™", "hoshiとそら"],
		["HOSHI®の市©", "hoshiの市"],
		["TMとSMの市", "tmとsmの市"],
		["C™+", "c"],
		["か™\u3099", "か"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

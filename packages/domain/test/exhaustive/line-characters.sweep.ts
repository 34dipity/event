import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { isForbidden } from "../forbidden-characters.ts";

const SPACES = [
	0x20, 0xa0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006,
	0x2007, 0x2008, 0x2009, 0x200a, 0x202f, 0x205f, 0x3000,
];
const JOINERS = [0x200c, 0x200d];
const BRAILLE_BLANK = 0x2800;

function isSelector(point: number): boolean {
	return (
		(point >= 0x180b && point <= 0x180f && point !== 0x180e) ||
		(point >= 0xfe00 && point <= 0xfe0f) ||
		(point >= 0xe0100 && point <= 0xe01ef)
	);
}

function found(text: string): string {
	const made = domain.line(text);
	return made.ok ? "accepted" : made.reason;
}

function places(sign: string): string[] {
	return [
		sign,
		`${sign}京`,
		`東${sign}`,
		`東${sign}京`,
		`東${sign}\uFE0F京`,
		`東\u200D${sign}京`,
	];
}

function atTheEdges(point: number, sign: string, inside: string): string[] {
	if (point === BRAILLE_BLANK || [...SPACES, ...JOINERS].includes(point)) {
		return ["blank-edge", "blank-edge", "blank-edge"];
	}
	return /^\p{M}$/u.test(sign)
		? ["orphan-mark", "orphan-mark", inside]
		: [inside, inside, inside];
}

function expected(point: number, sign: string): string[] {
	if (isForbidden(point)) {
		return places(sign).map(() => "forbidden-character");
	}
	const inside = sign.normalize("NFC") === sign ? "accepted" : "not-normalized";
	const joins = JOINERS.includes(point) || isSelector(point);
	return [
		...atTheEdges(point, sign, inside),
		inside,
		joins || SPACES.includes(point) ? "orphan-mark" : inside,
		joins ? "orphan-mark" : inside,
	];
}

test("line judges every code point at every place of a text", () => {
	ok("line" in domain);
	const wrong: string[] = [];
	for (let point = 0; point <= 0x10ffff; point += 1) {
		const sign = String.fromCodePoint(point);
		const verdicts = places(sign).map(found).join(" ");
		if (verdicts !== expected(point, sign).join(" ")) {
			wrong.push(`${point.toString(16)}: ${verdicts}`);
		}
	}
	deepStrictEqual(wrong.slice(0, 20), []);
	strictEqual(wrong.length, 0);
});

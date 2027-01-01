import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

type Token = readonly [written: string, shown: string];

const LETTER: Token = ["%62", "b"];
const TRACKING: Token = ["%5Fga", "_ga"];
const ESCAPE: Token = ["%2f", "%2F"];
const SLASH: Token = ["/", "/"];
const EXCLAMATION: Token = ["!", "!"];
const QUESTION: Token = ["?", "?"];
const AMPERSAND: Token = ["&", "&"];
const EQUALS: Token = ["=", "="];
const NUMBER: Token = ["#", "#"];

const NAMES = [LETTER, TRACKING, ESCAPE];
const SIGNS = [SLASH, EXCLAMATION, QUESTION, AMPERSAND, EQUALS, NUMBER];

function sequences(length: number): Token[][] {
	return length === 0
		? [[]]
		: sequences(length - 1).flatMap((tokens) =>
				[...NAMES, ...SIGNS].map((token) => [...tokens, token]),
			);
}

function shown(tokens: readonly Token[]): string {
	return tokens.map(([, text]) => text).join("");
}

function isKept([first, second]: readonly Token[]): boolean {
	const ended = second === undefined || second === EQUALS;
	return first !== undefined && !(first === TRACKING && ended);
}

function expected(tokens: readonly Token[]): string {
	const path: Token[] = [];
	const members: Token[][] = [];
	const fragment: Token[] = [];
	let part = path;
	for (const token of tokens) {
		const splits = token === (part === path ? QUESTION : AMPERSAND);
		if (part === fragment) {
			fragment.push(token);
		} else if (token === NUMBER) {
			part = fragment;
		} else if (splits) {
			part = [];
			members.push(part);
		} else {
			part.push(token);
		}
	}
	const query = members.filter(isKept).map(shown).join("&");
	const [first] = fragment;
	const routed = first === SLASH || first === EXCLAMATION;
	const search = query === "" ? "" : `?${query}`;
	return shown(path) + search + (routed ? `#${shown(fragment)}` : "");
}

function keyOf(text: string): string {
	const made = domain.webAddress(text);
	return made.ok ? domain.addressKey(made.value) : made.reason;
}

test("addressKey agrees with one scan of the tokens of every short address", () => {
	ok("addressKey" in domain);
	const ends = [0, 1, 2, 3, 4, 5].flatMap(sequences);
	strictEqual(ends.length, 66_430);
	const wrong: string[] = [];
	for (const start of [[], [LETTER, QUESTION, LETTER]]) {
		for (const end of ends) {
			const tokens = [...start, ...end];
			const text = tokens.map(([written]) => written).join("");
			const key = `https://a.b/${expected(tokens)}`;
			if (keyOf(`https://a.b/${text}`) !== key || keyOf(key) !== key) {
				wrong.push(`${text}: ${keyOf(`https://a.b/${text}`)}`);
			}
		}
	}
	deepStrictEqual(wrong.slice(0, 20), []);
});

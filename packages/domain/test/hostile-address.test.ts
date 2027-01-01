import { ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

const LONGEST = 2000;
const LONGEST_HOST = 253;
const START = "https://";

const ENDS = ["", "-", '"'];
const PLACES = ["", ":", ":1", "/", "/?", "/#", "/#/"];
const HOST_UNITS = ["a", "a.", "a-", "-", "1", "1a.", `${"a-".repeat(31)}a.`];
const ESCAPES = ["%", "%2", "%2e", "%41", "%2e%2ea/", "%2E/", "%zz"];
const PATHS = ["/", "/.", "/..a", "/...", "./", "a/", ".", "a", "1", ":", "@"];
const OTHERS = ["?", "#", "&", "=", "a=&", "_ga&", "gclid=1&", " ", "é", "\n"];

function filled(start: string, unit: string, length: number): string[] {
	const text = start + unit.repeat(length);
	return ENDS.map((end) => text.slice(0, length - end.length) + end);
}

const TEXTS = [
	"%41".repeat(1_000_000),
	...HOST_UNITS.flatMap((unit) =>
		filled(START, unit, START.length + LONGEST_HOST).flatMap((host) =>
			filled(`${host}/`, "a", LONGEST),
		),
	),
	...[...ESCAPES, ...PATHS, ...OTHERS].flatMap((unit) => [
		...filled("", unit, LONGEST),
		...filled(START, unit, LONGEST),
		...PLACES.flatMap((place) => filled(`${START}a.b${place}`, unit, LONGEST)),
	]),
];

type Work<Text> = (text: Text) => void;

function cost<Text>(work: Work<Text>, text: Text): number {
	const samples = Array.from({ length: 3 }, () => {
		const before = process.threadCpuUsage();
		for (let run = 0; run < 10; run += 1) {
			work(text);
		}
		const { user, system } = process.threadCpuUsage(before);
		return user + system;
	});
	return Math.min(...samples);
}

function staysCheap<Text extends string>(
	work: Work<Text>,
	texts: readonly Text[],
): void {
	const limit = cost((text) => /#.*"/.test(text), "#".repeat(LONGEST)) / 10;
	ok(cost((text) => /\/.*\/\.$/.test(text), "/".repeat(LONGEST)) > limit);
	for (const text of texts) {
		const spent = cost(work, text);
		ok(spent < limit, `${spent} of ${limit} for ${text.slice(0, 40)}`);
	}
}

test("webAddress judges every hostile text in a tenth of quadratic time", () => {
	ok("webAddress" in domain);
	ok(domain.webAddress("https://www.market.example/").ok);
	staysCheap(domain.webAddress, TEXTS);
});

test("addressKey reads every hostile address in a tenth of quadratic time", () => {
	ok("addressKey" in domain);
	const addresses = TEXTS.map(domain.webAddress).flatMap((made) =>
		made.ok ? [made.value] : [],
	);
	ok(addresses.length > 150, `${addresses.length} addresses`);
	staysCheap(domain.addressKey, addresses);
});

import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { acceptedLikeTheClass } from "./class-agreement.ts";

interface Place {
	readonly before: string;
	readonly after: string;
	readonly units: number;
	readonly pairs: number;
}

const PLACES: readonly Place[] = [
	{ before: "https://a", after: "b.example/", units: 38, pairs: 1441 },
	{ before: "https://", after: "b.example/", units: 36, pairs: 1368 },
	{ before: "https://b.example", after: "/", units: 37, pairs: 1487 },
	{ before: "https://b.example:", after: "/", units: 9, pairs: 99 },
	{ before: "https://b.example/a", after: "b", units: 85, pairs: 7255 },
	{ before: "https://b.example/", after: "/b", units: 84, pairs: 7228 },
	{ before: "https://b.example/?a", after: "b", units: 89, pairs: 7943 },
	{ before: "https://b.example/#a", after: "b", units: 89, pairs: 7943 },
];

const UNITS = Array.from({ length: 65_536 }, (_, unit) =>
	String.fromCharCode(unit),
);
const ASCII = UNITS.slice(0, 128);
const PAIRS = ASCII.flatMap((left) => ASCII.map((right) => left + right));

test("webAddress agrees with the URL class on every code unit at each place", () => {
	ok("webAddress" in domain);
	for (const { before, after, units } of PLACES) {
		const texts = UNITS.map((unit) => before + unit + after);
		strictEqual(acceptedLikeTheClass(texts), units, before);
	}
});

test("webAddress agrees with the URL class on every pair of ASCII characters", () => {
	ok("webAddress" in domain);
	for (const { before, after, pairs } of PLACES) {
		const texts = PAIRS.map((pair) => before + pair + after);
		strictEqual(acceptedLikeTheClass(texts), pairs, before);
	}
});

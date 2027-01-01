import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, property, uint8Array } from "fast-check";
import * as domain from "../src/index.ts";

test("eventId accepts 12 characters of its alphabet and refuses the rest", () => {
	ok("eventId" in domain);
	strictEqual(domain.eventId("0123456789ab"), "0123456789ab");
	strictEqual(domain.eventId("hjkmnpqrstvw"), "hjkmnpqrstvw");
	const refused = [
		"",
		"0123456789a",
		"0123456789abc",
		"0123456789aB",
		"0123456789ai",
		"0123456789al",
		"0123456789ao",
		"0123456789au",
		"0123456789a-",
		"0123456789ab\n",
	];
	for (const text of refused) {
		strictEqual(domain.eventId(text), undefined);
	}
});

test("eventIdFrom derives an accepted identifier from the first 12 bytes", async () => {
	ok("eventIdFrom" in domain);
	const bytes = [0, 1, 9, 10, 17, 18, 31, 32, 63, 255, 128, 42];
	strictEqual(domain.eventIdFrom(Uint8Array.from(bytes)), "019ahjz0zz0a");
	strictEqual(domain.eventIdFrom(new Uint8Array(12)), "000000000000");
	strictEqual(domain.eventIdFrom(new Uint8Array(11)), undefined);
	const check = (given: Uint8Array): void => {
		const made = domain.eventIdFrom(given);
		ok(made !== undefined);
		strictEqual(domain.eventId(made), made);
		strictEqual(domain.eventIdFrom(given.subarray(0, 12)), made);
	};
	const arrays = uint8Array({ minLength: 12, maxLength: 40 });
	await assert(property(arrays, check));
});

test("sourceId and seriesKey accept lower-case words joined by hyphens", () => {
	ok("sourceId" in domain && "seriesKey" in domain);
	const accepted = ["a", "kawasaki-events", "big-sight-2027", "x".repeat(64)];
	for (const text of accepted) {
		strictEqual(domain.sourceId(text), text);
		strictEqual(domain.seriesKey(text), text);
	}
	const refused = ["", "-a", "a-", "A", "a_b", "a b", "川崎", "a\n"];
	for (const text of [...refused, "x".repeat(65)]) {
		strictEqual(domain.sourceId(text), undefined);
		strictEqual(domain.seriesKey(text), undefined);
	}
});

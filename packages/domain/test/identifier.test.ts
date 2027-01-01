import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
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

test("eventIdFrom gives the bytes 0 to 35 the alphabet in its order", () => {
	ok("eventIdFrom" in domain && "eventId" in domain);
	const expected = ["0123456789ab", "cdefghjkmnpq", "rstvwxyz0123"];
	for (const [row, text] of expected.entries()) {
		const bytes = Uint8Array.from({ length: 12 }, (_, at) => 12 * row + at);
		strictEqual(domain.eventIdFrom(bytes), text);
		strictEqual(domain.eventId(text), text);
	}
});

test("sourceId and seriesKey accept letters, digits, and inner hyphens", () => {
	ok("sourceId" in domain && "seriesKey" in domain);
	const accepted = [
		"a",
		"ab",
		"a--b",
		"131130",
		"2027-winter",
		"kawasaki-events",
		"big-sight-2027",
		"x".repeat(64),
	];
	for (const text of accepted) {
		strictEqual(domain.sourceId(text), text);
		strictEqual(domain.seriesKey(text), text);
	}
	const signs = ["", "-a", "a-", "A", "aBc", "a_b", "a.b", "a/b", "a b"];
	const longer = [`${"x".repeat(63)}-`, "x".repeat(65)];
	for (const text of [...signs, ...longer, "川崎", "a\n"]) {
		strictEqual(domain.sourceId(text), undefined);
		strictEqual(domain.seriesKey(text), undefined);
	}
});

test("sourceId and seriesKey accept a hyphen inside a text and no other sign", () => {
	ok("sourceId" in domain && "seriesKey" in domain);
	const ends = "abcdefghijklmnopqrstuvwxyz0123456789";
	for (let code = 0; code < 128; code += 1) {
		const sign = String.fromCharCode(code);
		const places = [`${sign}a`, `a${sign}`, `a${sign}a`];
		const outer = ends.includes(sign);
		const expected = [outer, outer, outer || sign === "-"];
		const source = places.map((text) => domain.sourceId(text) === text);
		const series = places.map((text) => domain.seriesKey(text) === text);
		deepStrictEqual(source, expected, sign);
		deepStrictEqual(series, expected, sign);
	}
});

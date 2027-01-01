import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const LENGTH = 12;
const CODE_UNITS = 65_536;
const SYMBOLS = Array.from("0123456789abcdefghijklmnopqrstuvwxyz").filter(
	(each) => !"ilou".includes(each),
);

test("eventIdFrom maps every byte alone at every position", () => {
	ok("eventIdFrom" in domain);
	strictEqual(SYMBOLS.length, 32);
	for (const background of [0, 1, 31, 32, 127, 128, 255]) {
		const resting = SYMBOLS[background % 32];
		ok(resting !== undefined);
		for (let position = 0; position < LENGTH; position += 1) {
			const counts = new Map<string, number>();
			for (let byte = 0; byte < 256; byte += 1) {
				const bytes = new Uint8Array(LENGTH).fill(background);
				bytes[position] = byte;
				const made = domain.eventIdFrom(bytes);
				ok(made !== undefined);
				strictEqual(domain.eventId(made), made);
				const own = made.charAt(position);
				strictEqual(own, SYMBOLS[byte % 32]);
				const before: string = resting.repeat(position);
				const after: string = resting.repeat(LENGTH - position - 1);
				strictEqual(made, before + own + after);
				counts.set(own, (counts.get(own) ?? 0) + 1);
			}
			strictEqual(counts.size, 32);
			ok([...counts.values()].every((count) => count === 8));
		}
	}
});

test("eventIdFrom joins every pair of bytes at every pair of positions", () => {
	ok("eventIdFrom" in domain);
	const bytes = new Uint8Array(LENGTH);
	let pairs = 0;
	for (let left = 0; left < LENGTH; left += 1) {
		for (let right = left + 1; right < LENGTH; right += 1) {
			for (let value = 0; value < CODE_UNITS; value += 1) {
				bytes[left] = value >> 8;
				bytes[right] = value & 255;
				const made = domain.eventIdFrom(bytes);
				const same =
					made?.charAt(left) === SYMBOLS[(value >> 8) % 32] &&
					made?.charAt(right) === SYMBOLS[value % 32];
				if (!same) {
					ok(false, `bytes ${value} at ${left} and ${right} give ${made}`);
				}
				pairs += 1;
			}
			bytes[left] = 0;
			bytes[right] = 0;
		}
	}
	strictEqual(pairs, 66 * CODE_UNITS);
});

test("eventIdFrom reads 12 bytes of its view and refuses fewer", () => {
	ok("eventIdFrom" in domain);
	const store = Uint8Array.from({ length: 64 }, (_, index) => index * 5);
	for (let start = 0; start <= 20; start += 1) {
		for (let length = 0; length <= 40; length += 1) {
			const view = store.subarray(start, start + length);
			const expected = Array.from(view.subarray(0, LENGTH))
				.map((byte) => SYMBOLS[byte % 32])
				.join("");
			const made = domain.eventIdFrom(view);
			strictEqual(made, length < LENGTH ? undefined : expected);
		}
	}
});

test("eventId accepts its alphabet alone at every position", () => {
	ok("eventId" in domain);
	const allowed = new Set(SYMBOLS);
	for (let position = 0; position < LENGTH; position += 1) {
		const before = "7".repeat(position);
		const after = "7".repeat(LENGTH - position - 1);
		let accepted = 0;
		for (let unit = 0; unit < CODE_UNITS; unit += 1) {
			const own = String.fromCharCode(unit);
			const text = before + own + after;
			const made = domain.eventId(text);
			if (made !== (allowed.has(own) ? text : undefined)) {
				ok(false, `code unit ${unit} at ${position} gives ${made}`);
			}
			accepted += made === undefined ? 0 : 1;
		}
		strictEqual(accepted, 32);
	}
	for (let length = 0; length <= 40; length += 1) {
		const known = domain.eventId("7".repeat(length)) !== undefined;
		strictEqual(known, length === LENGTH);
	}
});

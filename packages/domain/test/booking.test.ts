import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, integer, property, uniqueArray } from "fast-check";
import * as domain from "../src/index.ts";
import { dayFrom, lineOf } from "./checked-values.ts";

test("booking keeps its rule, its days, and its note", () => {
	ok("booking" in domain);
	const note = lineOf("抽選");
	const listed = [dayFrom(20_850)];
	const accepted: domain.BookingFields[] = [
		{ rule: "required", days: { kind: "every" }, note },
		{ rule: "required", days: { kind: "unnamed" }, note: undefined },
		{ rule: "required", days: { kind: "listed", listed }, note },
		{ rule: "offered", days: { kind: "every" }, note },
		{ rule: "offered", days: { kind: "unnamed" }, note: undefined },
		{ rule: "offered", days: { kind: "listed", listed }, note },
		{ rule: "optional", note: undefined },
		{ rule: "notNeeded", note: undefined },
	];
	for (const fields of accepted) {
		const noisy = { ...fields, limit: 2 };
		deepStrictEqual(domain.booking(noisy), { ok: true, value: fields });
	}
});

test("booking drops days from a rule that needs no booking", () => {
	ok("booking" in domain);
	const note = lineOf("抽選");
	const days = { kind: "listed", listed: [] } as const;
	for (const rule of ["optional", "notNeeded"] as const) {
		const noisy = { rule, days, note };
		deepStrictEqual(domain.booking(noisy), { ok: true, value: { rule, note } });
	}
});

test("booking sorts its listed days by their number", () => {
	ok("booking" in domain);
	const listed = [100_000, 9, 20_850].map(dayFrom);
	const days = { kind: "listed", listed, place: "窓口" } as const;
	const made = domain.booking({ rule: "required", days, note: undefined });
	deepStrictEqual(listed, [100_000, 9, 20_850]);
	listed.pop();
	deepStrictEqual(made.ok && made.value, {
		rule: "required",
		days: { kind: "listed", listed: [9, 20_850, 100_000] },
		note: undefined,
	});
});

test("booking puts every listed day behind each smaller one", async () => {
	ok("booking" in domain);
	const check = (numbers: number[]): void => {
		const days = { kind: "listed", listed: numbers.map(dayFrom) } as const;
		const made = domain.booking({ rule: "required", days, note: undefined });
		ok(made.ok && made.value.rule === "required");
		const held = made.value.days;
		ok(held.kind === "listed");
		strictEqual(held.listed.length, numbers.length);
		for (const day of numbers) {
			const smaller = numbers.filter((other) => other < day);
			strictEqual(held.listed[smaller.length], day);
		}
	};
	const any = integer({ min: -100_000_000, max: 100_000_000 });
	await assert(property(uniqueArray(any, { minLength: 1 }), check));
});

test("booking refuses a list of days that is empty or repeats one", () => {
	ok("booking" in domain);
	const refused: [number[], string][] = [
		[[], "no-listed-day"],
		[[9, 9], "listed-day-repeated"],
		[[20_850, 9, 20_850], "listed-day-repeated"],
	];
	for (const [numbers, reason] of refused) {
		for (const rule of ["required", "offered"] as const) {
			const days = { kind: "listed", listed: numbers.map(dayFrom) } as const;
			const made = domain.booking({ rule, days, note: undefined });
			deepStrictEqual(made, { ok: false, reason });
		}
	}
});

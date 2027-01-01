import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { chargeOf } from "./checked-values.ts";

const KINDS = ["paid", "conditional", "order"] as const;

test("price keeps free entry without any charge", () => {
	ok("price" in domain);
	const made = { ok: true, value: { kind: "free" } };
	const noisy = { kind: "free", charges: [chargeOf("一般", 1500)] } as const;
	deepStrictEqual(domain.price({ kind: "free" }), made);
	deepStrictEqual(domain.price(noisy), made);
});

test("price keeps its charges in the order of the page", () => {
	ok("price" in domain);
	const adult = chargeOf("一般", 1500);
	const guest = chargeOf("付き添い", 0);
	const host = chargeOf("庭園の入園料", undefined);
	const lists = [
		[adult],
		[chargeOf("学生", 800), adult],
		[guest, adult],
		[adult, guest, guest],
		[guest, host],
		[host],
		[adult, adult],
	];
	for (const kind of KINDS) {
		for (const charges of lists) {
			const made = domain.price({ kind, charges });
			deepStrictEqual(made, { ok: true, value: { kind, charges } });
		}
	}
});

test("price requires a charge for a conditional price alone", () => {
	ok("price" in domain);
	for (const kind of ["paid", "order"] as const) {
		const made = domain.price({ kind, charges: [] });
		deepStrictEqual(made, { ok: true, value: { kind, charges: [] } });
	}
	const made = domain.price({ kind: "conditional", charges: [] });
	deepStrictEqual(made, { ok: false, reason: "no-charge" });
});

test("price refuses a list of zero amounts alone", () => {
	ok("price" in domain);
	const guest = chargeOf("付き添い", 0);
	for (const kind of KINDS) {
		for (const charges of [[guest], [guest, guest]]) {
			const made = domain.price({ kind, charges });
			deepStrictEqual(made, { ok: false, reason: "zero-amounts-alone" });
		}
	}
});

test("a price stays the same when its list of charges changes later", () => {
	ok("price" in domain);
	const adult = chargeOf("一般", 1500);
	const charges = [adult];
	const made = domain.price({ kind: "paid", charges });
	charges.push(chargeOf("学生", 800));
	deepStrictEqual(made.ok && made.value, { kind: "paid", charges: [adult] });
});

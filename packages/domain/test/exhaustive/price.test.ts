import { fail, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { dayFrom, lineOf, yenOf } from "../checked-values.ts";

const FIRST_DAY = 20_850;
const DAYS = [-4, -3, -2, -1, 0, 1, 2, 3];
const KINDS = ["paid", "conditional", "order"] as const;

interface Ticket {
	readonly amount: domain.Yen | undefined;
	readonly sold: string;
	readonly charge: domain.Charge;
}

function everyTicket(): Ticket[] {
	const sales = [
		{ advance: undefined, sold: "oooooooo" },
		{ advance: { lastDay: undefined }, sold: "oooo----" },
		{ advance: { lastDay: dayFrom(FIRST_DAY - 3) }, sold: "oo------" },
		{ advance: { lastDay: dayFrom(FIRST_DAY + 1) }, sold: "oooooo--" },
	];
	const labels = [undefined, lineOf("一般")];
	const amounts = [undefined, yenOf(0), yenOf(500), yenOf(700)];
	return sales.flatMap(({ advance, sold }) =>
		labels.flatMap((label) =>
			amounts.flatMap((amount) => {
				const charge = domain.charge({ label, amount, advance });
				return charge === undefined ? [] : [{ amount, sold, charge }];
			}),
		),
	);
}

function everyList(): (readonly Ticket[])[] {
	const tickets = everyTicket();
	const lists: (readonly Ticket[])[] = [[]];
	for (const list of lists) {
		if (list.length < 3) {
			lists.push(...tickets.map((ticket) => [...list, ticket]));
		}
	}
	return lists;
}

function refusalOf(kind: string, list: readonly Ticket[]): string | undefined {
	const amounts = new Set(list.map(({ amount }) => amount));
	if (kind === "conditional" && amounts.size === 0) {
		return "no-charge";
	}
	return [...amounts].join() === "0" ? "zero-amounts-alone" : undefined;
}

test("price judges every list of up to three charges", () => {
	ok("price" in domain);
	const lists = everyList();
	strictEqual(lists.length, 1 + 28 + 28 ** 2 + 28 ** 3);
	let refused = 0;
	for (const kind of KINDS) {
		for (const list of lists) {
			const charges = list.map(({ charge }) => charge);
			const made = domain.price({ kind, charges });
			const reason = made.ok ? undefined : made.reason;
			if (reason !== refusalOf(kind, list)) {
				fail(JSON.stringify({ kind, charges, reason }));
			}
			refused += made.ok ? 0 : 1;
		}
	}
	strictEqual(refused, 1 + 3 * (8 + 8 ** 2 + 8 ** 3));
});

function rowOf(list: readonly Ticket[], place: number): string {
	const amounts = list
		.filter(({ sold }) => sold.charAt(place) === "o")
		.map(({ amount }) => `${amount ?? 0} `)
		.join("")
		.replaceAll(/\b0 /g, "");
	if (amounts === "") {
		return "paid";
	}
	const alone = /^(\d+ )\1*$/.test(amounts);
	return `${alone ? "amount" : "amountAndOthers"} ${amounts.split(" ")[0]}`;
}

test("priceSummary agrees with the tickets on sale on every day", () => {
	ok("priceSummary" in domain);
	const firstDay = dayFrom(FIRST_DAY);
	const today = DAYS.map((day) => dayFrom(FIRST_DAY + day));
	const rows = new Set<string>();
	for (const kind of KINDS) {
		for (const list of everyList()) {
			const charges = list.map(({ charge }) => charge);
			const made = domain.price({ kind, charges });
			const held = made.ok ? made.value : undefined;
			for (const [place, day] of made.ok ? today.entries() : []) {
				const summary = domain.priceSummary(held, day, firstDay);
				const row = Object.values(summary).join(" ");
				const expected = kind === "paid" ? rowOf(list, place) : kind;
				if (row !== expected) {
					fail(JSON.stringify({ kind, place, charges, row, expected }));
				}
				rows.add(row);
			}
		}
	}
	strictEqual(rows.size, 7);
});

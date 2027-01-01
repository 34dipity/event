import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { chargeOf, lineOf } from "./checked-values.ts";
import { areaTableOf } from "./event-values.ts";
import { rowWith, visitIn, wanting } from "./row-values.ts";
import { accepted } from "./schedule-values.ts";

test("satisfies finds a row that holds every wanted word", () => {
	ok("satisfies" in domain);
	const organizers = [lineOf("月見文化財団")];
	const row = rowWith({ name: lineOf("ソラの市"), organizers });
	const queries: [query: string, fits: boolean][] = [
		["", true],
		["ソラ", true],
		["月見 ソラ", true],
		["花火", false],
		["ソラ 花火", false],
		["花火 ソラ", false],
	];
	for (const [query, fits] of queries) {
		const words = domain.keywords(query);
		const searched = domain.searchable(row);
		strictEqual(domain.satisfies(searched, wanting({ words })), fits);
	}
});

test("satisfies finds an event that has one of the wanted categories", () => {
	ok("satisfies" in domain);
	const categories = accepted(domain.categories(["cafe", "anime", "local"]));
	const searched = domain.searchable(rowWith({ categories }));
	const lists: [wanted: domain.Category[], fits: boolean][] = [
		[[], true],
		[["cafe"], true],
		[["anime"], true],
		[["local"], true],
		[["shop"], false],
		[["cafe", "shop"], true],
		[["shop", "local"], true],
		[["shop", "festival"], false],
	];
	for (const [wanted, fits] of lists) {
		const conditions = wanting({ categories: wanted });
		strictEqual(domain.satisfies(searched, conditions), fits);
	}
});

test("satisfies finds an event whose mode is one of the wanted modes", () => {
	ok("satisfies" in domain);
	const table = areaTableOf(["45", "星見県"]);
	const online = { mode: "online" } as const;
	const attendances = [visitIn("45"), visitIn("45", {}, "mixed"), online];
	const lists: [modes: domain.Attendance["mode"][], found: string][] = [
		[[], "onsite mixed online"],
		[["onsite"], "onsite"],
		[["mixed"], "mixed"],
		[["online"], "online"],
		[["online", "onsite"], "onsite online"],
		[["mixed", "online"], "mixed online"],
		[["onsite", "online", "mixed"], "onsite mixed online"],
	];
	for (const [modes, found] of lists) {
		const fitting = attendances.filter((attendance) => {
			const searched = domain.searchable(rowWith({ attendance }, table));
			return domain.satisfies(searched, wanting({ modes }));
		});
		strictEqual(fitting.map(({ mode }) => mode).join(" "), found);
	}
});

test("satisfies finds the free events alone when the entry must be free", () => {
	ok("satisfies" in domain);
	const charges = [chargeOf("一般", 1500), chargeOf("子ども", 0)];
	const prices: (domain.PriceFields | undefined)[] = [
		{ kind: "free" },
		{ kind: "paid", charges },
		{ kind: "paid", charges: [] },
		{ kind: "conditional", charges },
		{ kind: "order", charges: [] },
		undefined,
	];
	for (const fields of prices) {
		const price = fields && accepted(domain.price(fields));
		const searched = domain.searchable(rowWith({ price }));
		const fits = fields?.kind === "free";
		strictEqual(domain.satisfies(searched, wanting({ isFree: true })), fits);
		strictEqual(domain.satisfies(searched, wanting({ isFree: false })), true);
	}
});

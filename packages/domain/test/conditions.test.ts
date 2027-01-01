import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { areaOf, chargeOf, lineOf } from "./checked-values.ts";
import { areaTableOf } from "./event-values.ts";
import { rowWith, smallCountry, visitIn, wanting } from "./row-values.ts";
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

test("satisfies finds an event at a venue with a stream by either mode", () => {
	ok("satisfies" in domain);
	const table = areaTableOf(["45", "星見県"]);
	const online = { mode: "online" } as const;
	const attendances = [visitIn("45"), visitIn("45", {}, "mixed"), online];
	const lists: [modes: domain.Conditions["modes"], found: string][] = [
		[[], "onsite mixed online"],
		[["onsite"], "onsite mixed"],
		[["online"], "mixed online"],
		[["onsite", "online"], "onsite mixed online"],
		[["online", "onsite"], "onsite mixed online"],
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

function placesOf(conditions: Partial<domain.Conditions>): string {
	const country = smallCountry();
	const places = [...country.map(({ area }) => area), "online"];
	const fitting = places.filter((place) => {
		const attendance =
			place === "online" ? ({ mode: place } as const) : visitIn(place);
		const searched = domain.searchable(rowWith({ attendance }, country));
		return domain.satisfies(searched, wanting(conditions));
	});
	return fitting.join(" ");
}

test("satisfies finds an event whose path holds one of the wanted areas", () => {
	ok("satisfies" in domain);
	const lists: [wanted: string[], found: string][] = [
		[[], "45 45100 45102 45103 45301 46 46101 online"],
		[["45"], "45 45100 45102 45103 45301"],
		[["45100"], "45100 45102 45103"],
		[["45102"], "45102"],
		[["45301"], "45301"],
		[["46101"], "46101"],
		[["46", "45103"], "45103 46 46101"],
		[["45103", "47"], "45103"],
		[["47"], ""],
	];
	for (const [wanted, found] of lists) {
		strictEqual(placesOf({ areas: wanted.map(areaOf) }), found);
	}
});

test("satisfies admits an event that names the prefecture of a wanted city alone", () => {
	ok("satisfies" in domain);
	const lists: [wanted: string[], found: string][] = [
		[[], "45 45100 45102 45103 45301 46 46101 online"],
		[["45"], "45 45100 45102 45103 45301"],
		[["45100"], "45 45100 45102 45103"],
		[["45102"], "45 45102"],
		[["45301"], "45 45301"],
		[["46101"], "46 46101"],
		[["46101", "45103"], "45 45103 46 46101"],
		[["47201"], ""],
	];
	for (const [wanted, found] of lists) {
		const areas = wanted.map(areaOf);
		strictEqual(placesOf({ areas, admitsPrefectureAlone: true }), found);
	}
});

test("satisfies computes no text without a word or after another refusal", () => {
	ok("satisfies" in domain);
	const plain = rowWith({});
	let reads = 0;
	const row: domain.Row = {
		...plain,
		get name() {
			reads += 1;
			return plain.name;
		},
	};
	const words = domain.keywords("ソラ");
	const searched = domain.searchable(row);
	const refusing: Partial<domain.Conditions>[] = [
		{ areas: [areaOf("45")] },
		{ categories: ["shop"] },
		{ modes: ["onsite"] },
		{ isFree: true },
	];
	for (const each of refusing) {
		const conditions = wanting({ ...each, words });
		strictEqual(domain.satisfies(searched, conditions), false);
	}
	const holding = { categories: ["festival"], modes: ["online"] } as const;
	strictEqual(domain.satisfies(searched, wanting(holding)), true);
	strictEqual(reads, 0);
	strictEqual(domain.satisfies(searched, wanting({ ...holding, words })), true);
	strictEqual(reads, 1);
});

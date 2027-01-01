import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { areaOf, chargeOf } from "../checked-values.ts";
import { rowWith, smallCountry, visitIn, wanting } from "../row-values.ts";
import { accepted } from "../schedule-values.ts";
import { arrangements } from "./enumeration.ts";

const PLACES = new Map<string, readonly string[]>([
	["45", ["west ward", "east ward", "city rest", "town", "first rest"]],
	["45100", ["west ward", "east ward", "city rest"]],
	["45102", ["west ward"]],
	["45103", ["east ward"]],
	["45301", ["town"]],
	["46", ["far ward", "second rest"]],
	["46101", ["far ward"]],
]);
const CODES = [...PLACES.keys()];
const PREFECTURES = ["45", "46"];
const MODES = ["onsite", "mixed", "online"] as const;
const WANTED_MODES = ["onsite", "online"] as const;
const FITTING: Record<(typeof WANTED_MODES)[number], readonly string[]> = {
	onsite: ["onsite", "mixed"],
	online: ["online", "mixed"],
};

interface Event {
	readonly place: string;
	readonly mode: (typeof MODES)[number];
	readonly price: domain.Price | undefined;
}

type Part = readonly [
	conditions: Partial<domain.Conditions>,
	fits: (event: Event) => boolean,
];

function everyEvent(): Event[] {
	const charges = [chargeOf("一般", 1500)];
	const charged = ["paid", "conditional", "order"] as const;
	const prices = [
		undefined,
		accepted(domain.price({ kind: "free" })),
		...charged.map((kind) => accepted(domain.price({ kind, charges }))),
	];
	return MODES.flatMap((mode) =>
		(mode === "online" ? [""] : CODES).flatMap((place) =>
			prices.map((price) => ({ place, mode, price })),
		),
	);
}

function upToTwo<Item>(items: readonly Item[]): Item[][] {
	return [0, 1, 2].flatMap((length) => arrangements(items, length));
}

function holds(outer: string, inner: string): boolean {
	const places = PLACES.get(inner) ?? ["no place"];
	return places.every((place) => PLACES.get(outer)?.includes(place));
}

function areaParts(admitsPrefectureAlone: boolean): Part[] {
	return upToTwo(CODES).map((codes) => [
		{ areas: codes.map(areaOf), admitsPrefectureAlone },
		({ place }) => {
			const isWhole = admitsPrefectureAlone && PREFECTURES.includes(place);
			const fits = (code: string): boolean =>
				holds(code, place) || (isWhole && holds(place, code));
			return codes.length === 0 || codes.some(fits);
		},
	]);
}

function modeParts(): Part[] {
	return upToTwo(WANTED_MODES).map((modes) => {
		const fitting = modes.flatMap((wanted) => FITTING[wanted]);
		return [
			{ modes },
			({ mode }) => modes.length === 0 || fitting.includes(mode),
		];
	});
}

function otherParts(): Part[][] {
	return [
		[
			[{ isFree: false }, () => true],
			[{ isFree: true }, ({ price }) => price?.kind === "free"],
		],
		[
			[{ words: domain.keywords("") }, () => true],
			[{ words: domain.keywords("ソラ") }, () => true],
			[{ words: domain.keywords("花火") }, () => false],
		],
		[
			[{ categories: [] }, () => true],
			[{ categories: ["festival"] }, () => true],
			[{ categories: ["cafe"] }, () => false],
		],
	];
}

function joined(starts: readonly Part[], ends: readonly Part[]): Part[] {
	return starts.flatMap(([start, before]) =>
		ends.map(([end, after]): Part => {
			return [{ ...start, ...end }, (event) => before(event) && after(event)];
		}),
	);
}

test("satisfies agrees with a model for every mix of facts and conditions", () => {
	ok("satisfies" in domain);
	const areas = [true, false].flatMap(areaParts);
	const mixes = [modeParts(), ...otherParts()]
		.reduce(joined, areas)
		.map(([part, fits]) => [wanting(part), fits] as const);
	const events = everyEvent();
	strictEqual(events.length, 75);
	strictEqual(mixes.length, 114 * 7 * 2 * 3 * 3);
	const wrong: object[] = [];
	let found = 0;
	for (const event of events) {
		const { place, mode, price } = event;
		const attendance = mode === "online" ? { mode } : visitIn(place, {}, mode);
		const row = rowWith({ attendance, price }, smallCountry());
		const searched = domain.searchable(row);
		for (const [conditions, fits] of mixes) {
			const isFound = domain.satisfies(searched, conditions);
			found += isFound ? 1 : 0;
			if (isFound !== fits(event)) {
				wrong.push({ event, conditions });
			}
		}
	}
	deepStrictEqual(wrong.slice(0, 5), []);
	strictEqual(found, (418 * 5 + 418 * 7 + 2 * 5) * 6 * 2 * 2);
});

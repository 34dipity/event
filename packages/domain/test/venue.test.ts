import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { areaOf, lineOf } from "./checked-values.ts";

const NAME = "星見台文化会館";
const NICKNAME = "ほしみホール";
const HALL = "星見台市民会館";

function plainVenue(aliases: readonly string[]): domain.VenueFields {
	return {
		name: lineOf(NAME),
		space: undefined,
		address: undefined,
		area: areaOf("45"),
		aliases: aliases.map(lineOf),
	};
}

test("venue keeps the facts of a place and drops an unknown field", () => {
	ok("venue" in domain);
	const full = {
		name: lineOf(NAME),
		space: lineOf("第二展示室"),
		address: lineOf("宮崎県星見台市青葉町1-2-3"),
		area: areaOf("45999"),
		aliases: [lineOf(HALL), lineOf(NICKNAME)],
	};
	for (const fields of [plainVenue([]), full]) {
		const noisy = { ...fields, floor: 3 };
		deepStrictEqual(domain.venue(noisy), { ok: true, value: fields });
	}
});

test("venue refuses an alias that repeats or equals the name", () => {
	ok("venue" in domain);
	const refused: [string[], string][] = [
		[[NICKNAME, NICKNAME], "alias-repeated"],
		[[NICKNAME, HALL, NICKNAME], "alias-repeated"],
		[[NAME], "alias-equals-name"],
		[[NAME, NICKNAME], "alias-equals-name"],
		[[NICKNAME, NAME], "alias-equals-name"],
		[[NAME, NAME], "alias-repeated"],
	];
	for (const [aliases, reason] of refused) {
		const made = domain.venue(plainVenue(aliases));
		deepStrictEqual(made, { ok: false, reason });
	}
});

test("a venue stays the same when its list of aliases changes later", () => {
	ok("venue" in domain);
	const aliases = [lineOf(NICKNAME)];
	const made = domain.venue({ ...plainVenue([]), aliases });
	aliases.push(lineOf(HALL));
	deepStrictEqual(made.ok && made.value.aliases, [NICKNAME]);
});

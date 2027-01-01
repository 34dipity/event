import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { areaTable, instant, type NamedArea } from "@event/domain";
import { sampleAreas, sampleEvents } from "@event/samples";
import { assert, property, shuffledSubarray } from "fast-check";
import * as application from "../src/index.ts";
import { accepted, known } from "./checked.ts";
import { contentOf } from "./editions.ts";

function codesOf(areas: readonly NamedArea[]): string {
	return areas.map(({ area }) => area).join(" ");
}

test("an edition holds one document for each event in the order of the IDs", () => {
	ok("editionContent" in application);
	const events = sampleEvents();
	const { publishedAt, documents } = contentOf(events);
	strictEqual(publishedAt, 1_798_761_600_000);
	deepStrictEqual(
		documents.map(({ record, areas }) => `${record.id} ${codesOf(areas)}`),
		[
			"2h7zv3c8qmxt 14 14100 14103",
			"4tq8b1wz6hnc 13 13116",
			"7j3mq0a5vhzc 13 13101",
			"9c0r7mxe2gva 11 11201",
			"b9e4k6r1x2gd 14 14130",
			"e6w1n4p9z0rk 14 14100",
			"g2p7d9z4m1sv ",
			"k3v9x0m2p7qd 13 13113",
			"k8d2y5jq1stb 14 14100",
			"n0y8t5h3wcq7 12 12204",
			"r5b0g9k4ydwj 13 13108",
			"w1x6s2t7n8ep 12 12204",
		],
	);
	const given = new Map(events.map((event) => [event.id, event]));
	for (const { record } of documents) {
		strictEqual(record, given.get(record.id));
	}
});

test("an edition names the smallest event of the first fault that it finds", () => {
	ok("editionContent" in application);
	const noAreas = accepted(areaTable([]));
	const publishedAt = known(instant(0));
	const events = new Map(
		sampleEvents().map((event) => [event.id.slice(0, 2), event]),
	);
	const lists: readonly (readonly [names: string[], expected: string])[] = [
		[[], "no fault"],
		[["g2"], "no fault"],
		[["k3"], "unknown-area k3v9x0m2p7qd"],
		[["g2", "k3", "9c"], "unknown-area 9c0r7mxe2gva"],
		[["g2", "k3", "g2"], "id-repeated g2p7d9z4m1sv"],
		[["k3", "g2", "k3", "g2", "k3"], "id-repeated g2p7d9z4m1sv"],
		[["g2", "9c", "g2"], "id-repeated g2p7d9z4m1sv"],
	];
	for (const [names, expected] of lists) {
		const records = names.map((name) => known(events.get(name)));
		const made = application.editionContent(records, noAreas, publishedAt);
		const fault = made.ok ? ["no fault"] : Object.values(made.reason);
		strictEqual(fault.join(" "), expected);
	}
});

test("an edition holds each area of its events once in the order of the codes", () => {
	ok("editionContent" in application);
	const events = sampleEvents();
	const four = ["2h7zv3c8qmxt", "e6w1n4p9z0rk", "k3v9x0m2p7qd", "k8d2y5jq1stb"];
	const content = contentOf(events.filter(({ id }) => four.includes(id)));
	ok("areas" in content);
	strictEqual(codesOf(content.areas), "13 13113 14 14100 14103");
	strictEqual(content.areas.at(-1)?.name, "横浜市西区");
	deepStrictEqual(contentOf(events).areas, [...sampleAreas()]);
	deepStrictEqual(contentOf([]).areas, []);
});

test("the order of the records never changes an edition", async () => {
	ok("editionContent" in application);
	const events = sampleEvents();
	const expected = contentOf(events);
	const orders = shuffledSubarray([...events], { minLength: events.length });
	const same = property(orders, (records) => {
		deepStrictEqual(contentOf(records), expected);
	});
	await assert(same);
});

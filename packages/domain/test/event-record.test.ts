import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { plainEvent, readingOf } from "./event-values.ts";

test("eventRecord keeps the facts of an event and drops an unknown field", () => {
	ok("eventRecord" in domain);
	const fields = plainEvent();
	const noisy = { ...fields, rank: 7 };
	deepStrictEqual(domain.eventRecord(noisy), { ok: true, value: fields });
});

test("eventRecord refuses an alias that repeats or equals the name", () => {
	ok("eventRecord" in domain);
	const name = lineOf("星の市");
	const nickname = lineOf("ほしいち");
	const label = lineOf("Hoshi Market");
	const refused: [domain.Line[], string][] = [
		[[nickname, nickname], "alias-repeated"],
		[[nickname, label, nickname], "alias-repeated"],
		[[name, name], "alias-repeated"],
		[[name], "alias-equals-name"],
		[[nickname, name], "alias-equals-name"],
	];
	for (const [aliases, reason] of refused) {
		const made = domain.eventRecord({ ...plainEvent(), name, aliases });
		deepStrictEqual(made, { ok: false, reason });
	}
});

test("eventRecord refuses a reading or an organizer that repeats", () => {
	ok("eventRecord" in domain);
	const readings = ["ほしのいち", "ほしいち", "ほしのいち"].map(readingOf);
	const organizers = ["星見台文化財団", "星見台文化財団"].map(lineOf);
	deepStrictEqual(domain.eventRecord({ ...plainEvent(), readings }), {
		ok: false,
		reason: "reading-repeated",
	});
	deepStrictEqual(domain.eventRecord({ ...plainEvent(), organizers }), {
		ok: false,
		reason: "organizer-repeated",
	});
});

test("an event record stays the same when its lists change later", () => {
	ok("eventRecord" in domain);
	const aliases = [lineOf("ほしいち")];
	const readings = [readingOf("ほしのいち")];
	const organizers = [lineOf("星見台文化財団")];
	const lists = { aliases, readings, organizers };
	const made = domain.eventRecord({ ...plainEvent(), ...lists });
	for (const list of [aliases, readings, organizers]) {
		list.pop();
	}
	deepStrictEqual(made.ok && made.value, {
		...plainEvent(),
		aliases: ["ほしいち"],
		readings: ["ほしのいち"],
		organizers: ["星見台文化財団"],
	});
});

import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { plainEvent } from "./event-values.ts";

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

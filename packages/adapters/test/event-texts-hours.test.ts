import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Hours } from "@event/domain";
import * as adapters from "../src/index.ts";
import { at, hours } from "./event-texts-values.ts";

test("hoursText writes the times that a page states", () => {
	ok("hoursText" in adapters);
	const stated: [Hours, string][] = [
		[hours(at(10), at(17)), "10:00〜17:00"],
		[hours(at(9, 5), at(10)), "9:05〜10:00"],
		[hours(at(0), at(9, 59)), "0:00〜9:59"],
		[hours(at(19)), "19:00〜"],
		[hours(undefined, at(17)), "〜17:00"],
		[hours(), "時刻の記載なし"],
	];
	for (const [held, text] of stated) {
		strictEqual(adapters.hoursText(held), text);
	}
});

test("hoursText keeps a time after midnight above 24:00", () => {
	ok("hoursText" in adapters);
	const late: [Hours, string][] = [
		[hours(at(22), at(23, 59)), "22:00〜23:59"],
		[hours(at(22), at(24)), "22:00〜24:00"],
		[hours(at(25, 30), at(27)), "25:30〜27:00"],
		[hours(at(24, 9), at(47, 59)), "24:09〜47:59"],
	];
	for (const [held, text] of late) {
		strictEqual(adapters.hoursText(held), text);
	}
});

test("hoursText puts the last entry in brackets behind the times", () => {
	ok("hoursText" in adapters);
	const limited: [Hours, string][] = [
		[hours(at(10), at(18), at(17, 30)), "10:00〜18:00（最終入場 17:30）"],
		[hours(at(10), undefined, at(17, 30)), "10:00〜（最終入場 17:30）"],
		[hours(at(22), at(27), at(26, 5)), "22:00〜27:00（最終入場 26:05）"],
	];
	for (const [held, text] of limited) {
		strictEqual(adapters.hoursText(held), text);
	}
});

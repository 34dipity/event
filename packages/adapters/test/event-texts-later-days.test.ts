import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Status } from "@event/domain";
import * as adapters from "../src/index.ts";
import { at, dated, keysOf, occurrence, on } from "./event-texts-values.ts";

test("laterDaysText counts each day after the shown one once", () => {
	ok("laterDaysText" in adapters);
	const tour = dated(
		occurrence("2027-01-16", { start: at(13) }),
		occurrence("2027-01-16", { start: at(18) }),
		occurrence("2027-01-17", { start: at(13) }),
		occurrence("2027-01-17", { start: at(18) }),
		occurrence("2027-01-23"),
	);
	const counts: [shown: string, text: string | undefined][] = [
		["2027-01-15", "ほか3日"],
		["2027-01-16", "ほか2日"],
		["2027-01-17", "ほか1日"],
		["2027-01-22", "ほか1日"],
		["2027-01-23", undefined],
	];
	for (const [shown, text] of counts) {
		strictEqual(adapters.laterDaysText(tour, on(shown)), text);
	}
});

test("laterDaysText leaves out a day on which nothing takes place", () => {
	ok("laterDaysText" in adapters);
	const counts: Record<Status, string | undefined> = {
		scheduled: "ほか1日",
		cancelled: undefined,
		postponed: undefined,
		rescheduled: "ほか1日",
		movedOnline: "ほか1日",
	};
	const earlier = { day: on("2027-01-09"), start: undefined };
	for (const status of keysOf(counts)) {
		const previous = status === "rescheduled" ? [earlier] : [];
		const tour = dated(
			occurrence("2027-01-16"),
			occurrence("2027-01-17", { status, previous }),
		);
		const text = adapters.laterDaysText(tour, on("2027-01-16"));
		strictEqual(text, counts[status]);
	}
});

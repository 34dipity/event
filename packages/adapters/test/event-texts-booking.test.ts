import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
	type BookingDays,
	type BookingFields,
	type BookingMarker,
	booking,
	type Schedule,
} from "@event/domain";
import * as adapters from "../src/index.ts";
import {
	accepted,
	dated,
	keysOf,
	occurrence,
	on,
	span,
} from "./event-texts-values.ts";

test("bookingMarkerText names each marker of a list row", () => {
	ok("bookingMarkerText" in adapters);
	const texts: Record<BookingMarker, string> = {
		required: "要予約",
		requiredOnSomeDays: "一部要予約",
		offered: "予約あり",
	};
	for (const marker of keysOf(texts)) {
		strictEqual(adapters.bookingMarkerText(marker), texts[marker]);
	}
});

type RuleOfDays = Extract<BookingFields, { days: BookingDays }>["rule"];

function textFor(fields: BookingFields, schedule: Schedule): string {
	return adapters.bookingText(accepted(booking(fields)), schedule);
}

test("bookingText gives each rule with its days", () => {
	ok("bookingText" in adapters);
	const fair = span("2026-12-26", "2027-01-11");
	const note = undefined;
	const dates = ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"];
	const listed = [...dates, "2027-01-03"].map(on);
	const texts: Record<BookingDays["kind"], Record<RuleOfDays, string>> = {
		every: { required: "必要", offered: "受付あり" },
		listed: {
			required: "12月30日〜1月3日のみ必要",
			offered: "12月30日〜1月3日のみ受付",
		},
		unnamed: {
			required: "一部の日は必要（日は公式ページで確認）",
			offered: "一部の日に受付あり（日は公式ページで確認）",
		},
	};
	for (const kind of keysOf(texts)) {
		const days = kind === "listed" ? { kind, listed } : { kind };
		for (const rule of keysOf(texts[kind])) {
			strictEqual(textFor({ rule, days, note }, fair), texts[kind][rule]);
		}
	}
	const others: Record<Exclude<BookingFields["rule"], RuleOfDays>, string> = {
		optional: "可能（予約なしでも入場可）",
		notNeeded: "不要",
	};
	for (const rule of keysOf(others)) {
		strictEqual(textFor({ rule, note }, fair), others[rule]);
	}
});

test("bookingText counts weekdays from the first date to the last one", () => {
	ok("bookingText" in adapters);
	const saturdays = ["2027-01-16", "2027-01-23", "2027-01-30"];
	const days = { kind: "listed", listed: saturdays.map(on) } as const;
	const required = { rule: "required", days, note: undefined } as const;
	const tours: [dates: string[], text: string][] = [
		[saturdays, "土曜日のみ必要"],
		[["2027-01-09", ...saturdays], "土曜日（1月9日を除く）のみ必要"],
		[[...saturdays, "2027-02-06"], "土曜日（2月6日を除く）のみ必要"],
	];
	for (const [dates, text] of tours) {
		const latestFirst = dates.toReversed().map((date) => occurrence(date));
		strictEqual(textFor(required, dated(...latestFirst)), text);
	}
});

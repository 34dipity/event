import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { BookingMarker } from "@event/domain";
import * as adapters from "../src/index.ts";
import { keysOf } from "./event-texts-values.ts";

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

import { ok } from "node:assert/strict";
import { test } from "node:test";
import { sampleEvents } from "@event/samples";
import * as application from "../src/index.ts";
import { agreeInEachRange } from "./view-agreement.ts";

test("each view of the samples needs the months of its range alone", async () => {
	ok("rowsWithin" in application);
	await agreeInEachRange(sampleEvents(), [
		"2026-12-31",
		"2027-01-01",
		"2027-01-09",
		"2027-01-31",
		"2027-02-01",
		"2027-02-28",
		"2027-03-14",
		"2027-04-09",
		"2027-04-10",
	]);
});

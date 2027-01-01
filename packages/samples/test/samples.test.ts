import { deepStrictEqual, doesNotReject, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "@event/domain";

function january(first: number, last: number): domain.DayRange {
	const [from, to] = [first, last].map((day) =>
		domain.dayOf({ year: 2027, month: 1, day }),
	);
	ok(from !== undefined && to !== undefined);
	return { first: from, last: to };
}

function listed(
	events: readonly domain.EventRecord[],
	range: domain.DayRange,
): string[] {
	return domain
		.dailyEntries(events, range)
		.map(({ rank, end, status, event }) =>
			[rank, end, status, event.name].join(" "),
		);
}

test("the samples hold the events of the designed days", async () => {
	const opened = import("../src/index.ts");
	await doesNotReject(opened);
	const events = (await opened).sampleEvents();
	deepStrictEqual(listed(events, january(9, 9)), [
		"540 960 scheduled 川越 新春だるま市",
		"660 1020 cancelled 冬のクラフトマルシェ",
		"1140 1170 postponed みなと冬花火",
	]);
});

import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "@event/domain";
import * as samples from "../src/index.ts";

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

test("the samples hold the events of the designed days", () => {
	ok("sampleEvents" in samples);
	const events = samples.sampleEvents();
	deepStrictEqual(listed(events, january(9, 9)), [
		"540 960 scheduled 川越 新春だるま市",
		"660 1020 cancelled 冬のクラフトマルシェ",
		"1140 1170 postponed みなと冬花火",
	]);
	deepStrictEqual(listed(events, january(10, 10)), [
		"660 900 scheduled ふゆの同人誌即売会 26",
		"unstated  scheduled 新春こども縁日",
	]);
	deepStrictEqual(listed(events, january(15, 16)), [
		"600 1080 scheduled Web標準カンファレンス 2027",
		"780 960 rescheduled ものづくり見本市 冬",
	]);
});

test("the samples hold the long runs of the designed days", () => {
	ok("sampleEvents" in samples);
	const day = january(9, 9);
	const running = domain.runningEntries(samples.sampleEvents(), day);
	deepStrictEqual(
		running.map(({ lastDay, event }) => [
			domain.civilDate(lastDay),
			event.name,
		]),
		[
			[{ year: 2027, month: 2, day: 7 }, "「月灯りの郵便局」コラボカフェ"],
			[{ year: 2027, month: 3, day: 14 }, "原画展「硝子の森」"],
		],
	);
});

function kindsOf(
	of: (event: domain.EventRecord) => readonly string[],
): string[] {
	return [...new Set(samples.sampleEvents().flatMap(of))].sort();
}

test("the samples cover every status and every form of attendance", () => {
	ok("sampleEvents" in samples);
	const statuses: Readonly<Record<domain.Status, true>> = {
		scheduled: true,
		cancelled: true,
		postponed: true,
		rescheduled: true,
		movedOnline: true,
	};
	deepStrictEqual(
		kindsOf(({ schedule }) =>
			schedule.kind === "dated"
				? schedule.occurrences.map(({ status }) => status)
				: [schedule.status],
		),
		Object.keys(statuses).sort(),
	);
	const modes: Readonly<Record<domain.Attendance["mode"], true>> = {
		onsite: true,
		online: true,
		mixed: true,
	};
	deepStrictEqual(
		kindsOf(({ attendance }) => [attendance.mode]),
		Object.keys(modes).sort(),
	);
});

function formOf({ schedule }: domain.EventRecord): string {
	if (schedule.kind === "dated") {
		return schedule.occurrences.length > 1 ? "repeated day" : "single day";
	}
	const length = domain.isRun(schedule) ? "run" : "shorter period";
	const closed = schedule.closedDays?.length ?? "unstated";
	return `${length}, closed ${closed}, special ${schedule.specialHours.length}`;
}

test("the samples cover single and repeated days, periods, and runs", () => {
	ok("sampleEvents" in samples);
	deepStrictEqual(
		kindsOf((event) => [formOf(event)]),
		[
			"repeated day",
			"run, closed 8, special 1",
			"run, closed unstated, special 0",
			"shorter period, closed 0, special 0",
			"single day",
		],
	);
});

test("the samples cover every kind of price and of booking", () => {
	ok("sampleEvents" in samples);
	const prices: Readonly<Record<domain.Price["kind"] | "unstated", true>> = {
		free: true,
		paid: true,
		conditional: true,
		order: true,
		unstated: true,
	};
	deepStrictEqual(
		kindsOf(({ price }) => [price?.kind ?? "unstated"]),
		Object.keys(prices).sort(),
	);
	deepStrictEqual(
		kindsOf(({ booking }) => {
			const days = booking && "days" in booking ? booking.days.kind : "no";
			return [`${booking?.rule ?? "unstated"}, ${days} days`];
		}),
		[
			"notNeeded, no days",
			"offered, every days",
			"optional, no days",
			"required, every days",
			"required, listed days",
			"required, unnamed days",
			"unstated, no days",
		],
	);
});

test("the sample areas name the place of each sample and no other place", () => {
	ok("sampleAreas" in samples);
	const areas = samples.sampleAreas();
	const paths = kindsOf((event) => {
		const row = domain.rowOf(event, areas);
		ok(row.ok);
		return [row.value.areas.map(({ name }) => name).join(" ")];
	});
	deepStrictEqual(paths, [
		"",
		"千葉県 船橋市",
		"埼玉県 川越市",
		"東京都 千代田区",
		"東京都 江東区",
		"東京都 渋谷区",
		"東京都 豊島区",
		"神奈川県 川崎市",
		"神奈川県 横浜市",
		"神奈川県 横浜市 横浜市西区",
	]);
	const named = new Set(paths.flatMap((path) => path.split(" ")));
	deepStrictEqual(
		areas.map(({ name }) => name).filter((name) => !named.has(name)),
		[],
	);
});

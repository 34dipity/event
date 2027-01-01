import { dayHours, type EventRecord } from "@event/domain";
import { accepted } from "./checked.ts";
import { at, booked, charged, kinds, on, onsite, text } from "./facts.ts";
import { period, record } from "./record.ts";

export function glassForestExhibition(): EventRecord {
	const mondays = [
		[1, 18],
		[1, 25],
		[2, 1],
		[2, 8],
		[2, 15],
		[2, 22],
		[3, 1],
		[3, 8],
	] as const;
	const finale = { start: at(10), end: at(17), lastEntry: at(16, 30) };
	return record("k3v9x0m2p7qd", {
		name: text("原画展「硝子の森」"),
		categories: kinds("exhibition"),
		schedule: period(on(1, 5), on(3, 14), {
			closedDays: mondays.map(([month, day]) => on(month, day)),
			start: at(10),
			end: at(18),
			lastEntry: at(17, 30),
			specialHours: [accepted(dayHours({ day: on(3, 14), ...finale }))],
		}),
		attendance: onsite("13113", "青葉ギャラリー"),
		price: charged("paid", ["一般", 1200]),
		booking: booked({ rule: "notNeeded", note: undefined }),
		organizers: [text("青葉ギャラリー")],
	});
}

export function moonlightCafe(): EventRecord {
	return record("4tq8b1wz6hnc", {
		name: text("「月灯りの郵便局」コラボカフェ"),
		categories: kinds("cafe"),
		schedule: period(on(1, 7), on(2, 7), { start: at(11), end: at(21) }),
		hoursNote: text("ラストオーダーは20時30分"),
		attendance: onsite("13116", "喫茶ほしあかり 池袋店"),
		booking: booked({
			rule: "required",
			days: { kind: "unnamed" },
			note: text("混雑が予想される日は予約制"),
		}),
		organizers: [text("喫茶ほしあかり")],
	});
}

export function nightDeskShop(): EventRecord {
	return record("2h7zv3c8qmxt", {
		name: text("文具の小さな店「つきよの机」"),
		categories: kinds("shop"),
		schedule: period(on(1, 22), on(1, 24), {
			closedDays: [],
			start: at(10),
			end: at(20),
		}),
		attendance: onsite("14103", "みなと駅ビル"),
		price: charged("order"),
		booking: booked({
			rule: "offered",
			days: { kind: "every" },
			note: undefined,
		}),
		organizers: [text("つきよの机")],
	});
}

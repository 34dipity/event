import type { EventRecord } from "@event/domain";
import {
	at,
	booked,
	charged,
	free,
	kinds,
	mixed,
	on,
	onsite,
	text,
} from "./facts.ts";
import { record, session, sessions } from "./record.ts";

export function darumaMarket(): EventRecord {
	return record("9c0r7mxe2gva", {
		name: text("川越 新春だるま市"),
		categories: kinds("local"),
		schedule: sessions(session(on(1, 9), { start: at(9), end: at(16) })),
		attendance: onsite("11201", "蔵の街広場"),
		price: free(),
		organizers: [text("新春だるま市実行委員会")],
	});
}

export function craftMarket(): EventRecord {
	const hours = { start: at(11), end: at(17) };
	return record("k8d2y5jq1stb", {
		name: text("冬のクラフトマルシェ"),
		categories: kinds("local"),
		schedule: sessions(session(on(1, 9), { ...hours, status: "cancelled" })),
		attendance: onsite("14100", "みなと公園"),
		price: free(),
		organizers: [text("みなと公園の会")],
	});
}

export function harborFireworks(): EventRecord {
	const hours = { start: at(19), end: at(19, 30) };
	return record("e6w1n4p9z0rk", {
		name: text("みなと冬花火"),
		categories: kinds("festival"),
		schedule: sessions(session(on(1, 9), { ...hours, status: "postponed" })),
		attendance: onsite("14100", "臨港パーク前"),
		price: free(),
		organizers: [text("みなと冬花火実行委員会")],
	});
}

export function winterBookFair(): EventRecord {
	return record("r5b0g9k4ydwj", {
		name: text("ふゆの同人誌即売会 26"),
		categories: kinds("doujin"),
		schedule: sessions(session(on(1, 10), { start: at(11), end: at(15) })),
		attendance: onsite("13108", "湾岸展示ホール"),
		price: charged("paid", ["一般", 1000]),
		booking: booked({ rule: "optional", note: undefined }),
		organizers: [text("ふゆの同人誌即売会準備会")],
	});
}

export function childrensFair(): EventRecord {
	return record("w1x6s2t7n8ep", {
		name: text("新春こども縁日"),
		categories: kinds("local"),
		schedule: sessions(session(on(1, 10), {})),
		attendance: onsite("12204", "中央公民館"),
		price: free(),
		organizers: [text("中央公民館")],
	});
}

export function webStandardsConference(): EventRecord {
	return record("7j3mq0a5vhzc", {
		name: text("Web標準カンファレンス 2027"),
		categories: kinds("conference"),
		schedule: sessions(session(on(1, 16), { start: at(10), end: at(18) })),
		attendance: mixed("13101", "丸の内ホール"),
		price: charged("paid", ["一般", 3000]),
		booking: booked({
			rule: "required",
			days: { kind: "every" },
			note: undefined,
		}),
		organizers: [text("Web標準カンファレンス運営事務局")],
	});
}

export function craftTradeFair(): EventRecord {
	const moved = session(on(1, 16), {
		start: at(13),
		end: at(16),
		status: "rescheduled",
		previous: [{ day: on(1, 15), start: at(13) }],
	});
	return record("b9e4k6r1x2gd", {
		name: text("ものづくり見本市 冬"),
		categories: kinds("trade-fair"),
		schedule: sessions(moved),
		attendance: onsite("14130", "産業会館"),
		price: free(),
		organizers: [text("ものづくり見本市事務局")],
	});
}

export function starPhotographyCourse(): EventRecord {
	const moved = session(on(1, 20), {
		start: at(20),
		end: at(21, 30),
		status: "movedOnline",
	});
	return record("g2p7d9z4m1sv", {
		name: text("はじめての星空写真講座"),
		categories: kinds("local"),
		schedule: sessions(moved),
		attendance: { mode: "online" },
		price: charged("paid", ["受講料", 1500]),
		booking: booked({
			rule: "required",
			days: { kind: "every" },
			note: undefined,
		}),
		organizers: [text("星空写真の会")],
	});
}

import type { EventRecord } from "@event/domain";
import { at, booked, charged, kinds, on, onsite, text } from "./facts.ts";
import { record, session, sessions } from "./record.ts";

export function lighthouseReadings(): EventRecord {
	const evening = { start: at(19), end: at(21) };
	return record("n0y8t5h3wcq7", {
		name: text("朗読と音楽の夜「灯台守の手紙」"),
		categories: kinds("local"),
		schedule: sessions(
			session(on(1, 23), evening),
			session(on(1, 30), { start: at(23), end: at(25) }),
			session(on(2, 6), evening),
		),
		attendance: onsite("12204", "海の見える小劇場"),
		price: charged("conditional", ["一般", 800], ["小学生以下", 0]),
		booking: booked({
			rule: "required",
			days: { kind: "listed", listed: [on(1, 30)] },
			note: undefined,
		}),
		organizers: [text("灯台守の会")],
	});
}

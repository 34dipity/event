import * as domain from "../src/index.ts";
import {
	addressOf,
	areaOf,
	chargeOf,
	lineOf,
	namedAreaOf,
	sourceOf,
} from "./checked-values.ts";
import {
	accepted,
	day,
	held,
	known,
	span,
	spanned,
} from "./schedule-values.ts";

export function readingOf(text: string): domain.Reading {
	return known(domain.reading(text));
}

export function bookingOn(
	rule: "required" | "offered",
	days: readonly number[],
): domain.Booking {
	const listed = { kind: "listed", listed: days.map(day) } as const;
	const note = lineOf("抽選");
	return accepted(domain.booking({ rule, days: listed, note }));
}

export function licence(): domain.Licence {
	const terms = addressOf("https://data.example/terms");
	return { kind: "licence", name: lineOf("CC BY 4.0"), terms };
}

export function areaTableOf(
	...list: readonly [area: string, name: string][]
): domain.AreaTable {
	const named = list.map(([area, name]) => namedAreaOf(area, name));
	return accepted(domain.areaTable(named));
}

export function recordOf(fields: domain.EventFields): domain.EventRecord {
	return accepted(domain.eventRecord(fields));
}

export function venueIn(area: string): domain.Venue {
	const fields = {
		name: lineOf("星見台文化会館"),
		space: lineOf("第二展示室"),
		address: undefined,
		area: areaOf(area),
		aliases: [lineOf("ほしみホール")],
	};
	return accepted(domain.venue(fields));
}

export function plainEvent(): domain.EventFields {
	return {
		id: known(domain.eventId("0123456789ab")),
		name: lineOf("星の市"),
		aliases: [],
		readings: [],
		categories: accepted(domain.categories(["festival"])),
		schedule: accepted(domain.dated([held(10)])),
		hoursNote: undefined,
		attendance: { mode: "online" },
		price: undefined,
		booking: undefined,
		organizers: [],
		officialPage: addressOf("https://hoshimi.example/market"),
		description: undefined,
		image: undefined,
		series: undefined,
		sources: accepted(domain.sources([sourceOf("files", "market")])),
	};
}

export function fullEvent(): domain.EventFields {
	const charges = [chargeOf("一般", 1500), chargeOf("子ども", 0)];
	const city = { ...sourceOf("hoshimi-city", "31"), basis: licence() };
	return {
		...plainEvent(),
		aliases: [lineOf("ほしのいち"), lineOf("Hoshi Market")],
		readings: [readingOf("ほしのいち"), readingOf("ほしいち")],
		schedule: spanned(span(10, 13, [11])),
		hoursNote: lineOf("ラストオーダーは閉店の30分前"),
		attendance: { mode: "mixed", venue: venueIn("45201") },
		price: accepted(domain.price({ kind: "paid", charges })),
		booking: bookingOn("required", [10, 12]),
		organizers: [lineOf("星見台文化財団"), lineOf("あおぞら市実行委員会")],
		description: { origin: "licensed", text: lineOf("星の下で開く市。") },
		image: {
			address: addressOf("https://hoshimi.example/cover.png"),
			credit: lineOf("星見台文化財団"),
			basis: licence(),
		},
		series: known(domain.seriesKey("hoshimi-market")),
		sources: accepted(domain.sources([sourceOf("files", "market"), city])),
	};
}

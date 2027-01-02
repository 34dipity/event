import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import {
	type Area,
	type Attendance,
	area,
	type NamedArea,
	type Row,
	type Venue,
	venue,
} from "@event/domain";
import * as adapters from "../src/index.ts";
import { accepted, keysOf, known, text } from "./event-texts-values.ts";

const PREFECTURE: [code: string, name: string] = ["45", "星見県"];
const CITY: [code: string, name: string] = ["45100", "星見市"];
const WARD: [code: string, name: string] = ["45102", "星見市南区"];

function areaOf(code: string): Area {
	return known(area(code));
}

function pathOf(...names: [code: string, name: string][]): NamedArea[] {
	return names.map(([code, name]) => ({
		area: areaOf(code),
		name: text(name),
	}));
}

function venueIn(code: string, name: string): Venue {
	return accepted(
		venue({
			name: text(name),
			space: text("2階"),
			address: undefined,
			area: areaOf(code),
			aliases: [],
		}),
	);
}

test("placeParts writes a place in Tokyo and one in Yokohama", () => {
	ok("placeParts" in adapters);
	const gallery = venueIn("13113", "青葉ギャラリー");
	const hall = venueIn("13101", "丸の内ホール");
	const harbor = venueIn("14103", "みなと展示場");
	const places: [Pick<Row, "attendance" | "areas">, adapters.PlaceParts][] = [
		[
			{
				attendance: { mode: "onsite", venue: gallery },
				areas: pathOf(["13", "東京都"], ["13113", "渋谷区"]),
			},
			{ name: "青葉ギャラリー", area: "（東京都渋谷区）" },
		],
		[
			{
				attendance: { mode: "mixed", venue: hall },
				areas: pathOf(["13", "東京都"], ["13101", "千代田区"]),
			},
			{ name: "丸の内ホール", area: "（東京都千代田区）と配信" },
		],
		[
			{
				attendance: { mode: "onsite", venue: harbor },
				areas: pathOf(
					["14", "神奈川県"],
					["14100", "横浜市"],
					["14103", "横浜市西区"],
				),
			},
			{ name: "みなと展示場", area: "（神奈川県横浜市西区）" },
		],
	];
	for (const [place, parts] of places) {
		deepStrictEqual(adapters.placeParts(place), parts);
	}
});

test("placeParts puts the prefecture and the last area behind the venue", () => {
	ok("placeParts" in adapters);
	const gallery = venueIn("45102", "青葉ギャラリー");
	const streams: Record<Exclude<Attendance["mode"], "online">, string> = {
		onsite: "",
		mixed: "と配信",
	};
	const paths: [areas: NamedArea[], bracket: string][] = [
		[pathOf(PREFECTURE), "（星見県）"],
		[pathOf(PREFECTURE, CITY), "（星見県星見市）"],
		[pathOf(PREFECTURE, CITY, WARD), "（星見県星見市南区）"],
		[[], ""],
	];
	for (const mode of keysOf(streams)) {
		const attendance = { mode, venue: gallery };
		for (const [areas, bracket] of paths) {
			deepStrictEqual(adapters.placeParts({ attendance, areas }), {
				name: "青葉ギャラリー",
				area: `${bracket}${streams[mode]}`,
			});
		}
	}
});

test("placeParts names an online event without an area", () => {
	ok("placeParts" in adapters);
	const online = { attendance: { mode: "online" }, areas: [] } as const;
	deepStrictEqual(adapters.placeParts(online), {
		name: "オンライン",
		area: "",
	});
});

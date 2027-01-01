import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import {
	type Area,
	type Attendance,
	area,
	type NamedArea,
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

test("placeParts puts the prefecture and the last area behind the venue", () => {
	ok("placeParts" in adapters);
	const gallery = accepted(
		venue({
			name: text("青葉ギャラリー"),
			space: text("2階"),
			address: undefined,
			area: areaOf("45102"),
			aliases: [],
		}),
	);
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

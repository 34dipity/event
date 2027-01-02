import { type AreaTable, area, areaTable, line } from "@event/domain";
import { accepted, known } from "./checked.ts";

const AREAS: readonly (readonly [code: string, name: string])[] = [
	["11", "埼玉県"],
	["11201", "川越市"],
	["12", "千葉県"],
	["12204", "船橋市"],
	["13", "東京都"],
	["13101", "千代田区"],
	["13108", "江東区"],
	["13113", "渋谷区"],
	["13116", "豊島区"],
	["14", "神奈川県"],
	["14100", "横浜市"],
	["14103", "横浜市西区"],
	["14130", "川崎市"],
];

export function sampleAreas(): AreaTable {
	const named = AREAS.map(([code, name]) => ({
		area: known(area(code)),
		name: accepted(line(name)),
	}));
	return accepted(areaTable(named));
}

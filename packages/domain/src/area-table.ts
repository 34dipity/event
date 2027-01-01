import type { Area } from "./area.ts";
import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Line } from "./text.ts";

export interface NamedArea {
	readonly area: Area;
	readonly name: Line;
}

export type AreaTable = Brand<readonly NamedArea[], "AreaTable">;

export type AreaTableRefusal =
	"area-repeated" | "prefecture-missing" | "city-missing";

const DIGITS_OF_A_MUNICIPALITY = 5;

function placeOf({ area }: NamedArea): number {
	return Number(area.padEnd(DIGITS_OF_A_MUNICIPALITY, "0"));
}

const DIGITS_OF_A_PREFECTURE = 2;

const WARD_OF_A_CITY = /市.+区$/;

function prefectureCode({ area }: NamedArea): string {
	return area.slice(0, DIGITS_OF_A_PREFECTURE);
}

function prefectureOf(
	held: NamedArea,
	list: readonly NamedArea[],
): NamedArea | undefined {
	const code = prefectureCode(held);
	return list.find(({ area }) => area === code);
}

function cityOf(
	ward: NamedArea,
	list: readonly NamedArea[],
): NamedArea | undefined {
	const code = prefectureCode(ward);
	return list
		.filter(({ name }) => name.endsWith("市") && ward.name.startsWith(name))
		.find(({ area }) => area.startsWith(code));
}

function tableRefusal(
	list: readonly NamedArea[],
): AreaTableRefusal | undefined {
	const codes = new Set(list.map(({ area }) => area));
	if (codes.size < list.length) {
		return "area-repeated";
	}
	if (list.some((each) => prefectureOf(each, list) === undefined)) {
		return "prefecture-missing";
	}
	const wards = list.filter(({ name }) => WARD_OF_A_CITY.test(name));
	return wards.some((each) => cityOf(each, list) === undefined)
		? "city-missing"
		: undefined;
}

export function areaTable(
	list: readonly NamedArea[],
): Result<AreaTable, AreaTableRefusal> {
	const refusal = tableRefusal(list);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const table = list
		.map(({ area, name }) => ({ area, name }))
		.sort((left, right) => placeOf(left) - placeOf(right));
	return accept(assume<readonly NamedArea[], "AreaTable">(table));
}

export function areaPath(
	area: Area,
	table: AreaTable,
): readonly [NamedArea, ...NamedArea[]] | undefined {
	const held = table.find((each) => each.area === area);
	if (held === undefined) {
		return undefined;
	}
	const isWard = WARD_OF_A_CITY.test(held.name);
	const city = isWard ? cityOf(held, table) : undefined;
	const [prefecture = held, ...below] = new Set([
		prefectureOf(held, table) ?? held,
		city ?? held,
		held,
	]);
	return [prefecture, ...below];
}

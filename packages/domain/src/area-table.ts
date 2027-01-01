import type { Area } from "./area.ts";
import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Line } from "./text.ts";

export interface NamedArea {
	readonly area: Area;
	readonly name: Line;
}

export type AreaTable = Brand<readonly NamedArea[], "AreaTable">;

export type AreaTableRefusal = "area-repeated";

const DIGITS_OF_A_MUNICIPALITY = 5;

function placeOf({ area }: NamedArea): number {
	return Number(area.padEnd(DIGITS_OF_A_MUNICIPALITY, "0"));
}

function tableRefusal(
	list: readonly NamedArea[],
): AreaTableRefusal | undefined {
	const codes = new Set(list.map(({ area }) => area));
	return codes.size < list.length ? "area-repeated" : undefined;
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

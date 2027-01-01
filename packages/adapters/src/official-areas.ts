import {
	type AreaTable,
	type AreaTableRefusal,
	area,
	areaTable,
	type Result,
} from "@event/domain";
import {
	type FormRefusal,
	type ListProblem,
	readEntries,
	refusedAt,
} from "./official-list.ts";

type AreaListRefusal = FormRefusal | "not-a-code" | AreaTableRefusal;

const FORM = {
	header: "code,name",
	keyIn: area,
	keyRefusal: "not-a-code",
} as const;

export function readAreaTable(
	text: string,
): Result<AreaTable, ListProblem<AreaListRefusal>> {
	const read = readEntries(text, FORM);
	if (!read.ok) {
		return read;
	}
	const named = read.value.map(({ key, name }) => ({ area: key, name }));
	const made = areaTable(named);
	return made.ok ? made : refusedAt(1, made.reason);
}

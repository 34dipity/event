import { type AreaTable, areaPath, type NamedArea } from "./area-table.ts";
import type { Attendance } from "./attendance.ts";
import type { EventFields, EventRecord } from "./event-record.ts";
import { accept, type Result, refuse } from "./result.ts";

export interface Row extends Pick<EventFields, "id" | "name" | "attendance"> {
	readonly areas: readonly NamedArea[];
}

function pathOf(
	attendance: Attendance,
	table: AreaTable,
): readonly NamedArea[] | undefined {
	return attendance.mode === "online"
		? []
		: areaPath(attendance.venue.area, table);
}

export function rowOf(
	record: EventRecord,
	table: AreaTable,
): Result<Row, "unknown-area"> {
	const { id, name, attendance } = record;
	const areas = pathOf(attendance, table);
	if (areas === undefined) {
		return refuse("unknown-area");
	}
	return accept({ id, name, attendance, areas });
}

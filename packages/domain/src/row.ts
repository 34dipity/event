import { type AreaTable, areaPath, type NamedArea } from "./area-table.ts";
import type { Attendance } from "./attendance.ts";
import { withoutNote } from "./booking.ts";
import type { EventFields, EventRecord } from "./event-record.ts";
import { accept, type Result, refuse } from "./result.ts";

export interface Row
	extends Pick<
		EventFields,
		| "id"
		| "name"
		| "aliases"
		| "readings"
		| "categories"
		| "schedule"
		| "attendance"
		| "price"
		| "booking"
		| "organizers"
		| "officialPage"
	> {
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
	const { id, name, aliases, readings, categories, schedule } = record;
	const { attendance, price, booking, organizers, officialPage } = record;
	const areas = pathOf(attendance, table);
	if (areas === undefined) {
		return refuse("unknown-area");
	}
	return accept({
		id,
		name,
		aliases,
		readings,
		categories,
		schedule,
		attendance,
		price,
		booking: booking && withoutNote(booking),
		organizers,
		officialPage,
		areas,
	});
}

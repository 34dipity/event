import {
	type DayRange,
	type EventId,
	lastDayOfMonth,
	type Result,
	type Row,
} from "@event/domain";
import type { CatalogFailure, Edition } from "./catalog.ts";

export async function rowsWithin(
	edition: Edition,
	range: DayRange,
): Promise<Result<readonly Row[], CatalogFailure>> {
	const latest = edition.months.at(-1);
	const touched = edition.months
		.filter((month) => month <= range.last)
		.filter(
			(month) => month === latest || lastDayOfMonth(month) >= range.first,
		);
	const answers = await Promise.all(
		touched.map((month) => edition.rows(month)),
	);
	const rows = new Map<EventId, Row>();
	for (const answer of answers) {
		if (!answer.ok) {
			return answer;
		}
		for (const row of answer.value) {
			rows.set(row.id, row);
		}
	}
	return { ok: true, value: [...rows.values()] };
}

import {
	type DayRange,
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
	const rows: Row[] = [];
	for (const answer of answers) {
		if (!answer.ok) {
			return answer;
		}
		rows.push(...answer.value);
	}
	return { ok: true, value: rows };
}

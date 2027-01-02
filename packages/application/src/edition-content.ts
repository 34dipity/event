import {
	type AreaTable,
	type EventId,
	type EventRecord,
	type Instant,
	type NamedArea,
	type Result,
	type Row,
	rowOf,
} from "@event/domain";
import type { EventDocument } from "./catalog.ts";
import { type MonthOfRows, monthsOfRows } from "./months-of-rows.ts";

export interface EditionContent {
	readonly publishedAt: Instant;
	readonly months: readonly MonthOfRows[];
	readonly areas: readonly NamedArea[];
	readonly documents: readonly EventDocument[];
}

export interface EditionRefusal {
	readonly reason: "id-repeated" | "unknown-area";
	readonly event: EventId;
}

function inIdOrder(left: EventRecord, right: EventRecord): number {
	const [smaller] = [left.id, right.id].sort();
	return smaller === left.id ? -1 : 1;
}

function repeatedId(records: readonly EventRecord[]): EventId | undefined {
	const groups = Map.groupBy(records, ({ id }) => id);
	return [...groups].find(([, held]) => held.length > 1)?.[0];
}

export function editionContent(
	records: readonly EventRecord[],
	areas: AreaTable,
	publishedAt: Instant,
): Result<EditionContent, EditionRefusal> {
	const ordered = [...records].sort(inIdOrder);
	const repeated = repeatedId(ordered);
	if (repeated !== undefined) {
		return { ok: false, reason: { reason: "id-repeated", event: repeated } };
	}
	const rows: Row[] = [];
	const documents: EventDocument[] = [];
	for (const record of ordered) {
		const made = rowOf(record, areas);
		if (!made.ok) {
			return { ok: false, reason: { reason: made.reason, event: record.id } };
		}
		rows.push(made.value);
		documents.push({ record, areas: made.value.areas });
	}
	const named = new Set(
		rows.flatMap((row) => row.areas.map(({ area }) => area)),
	);
	const value = {
		publishedAt,
		months: monthsOfRows(rows),
		areas: areas.filter(({ area }) => named.has(area)),
		documents,
	};
	return { ok: true, value };
}

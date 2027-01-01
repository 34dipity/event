import {
	type AreaTable,
	type EventId,
	type EventRecord,
	type Instant,
	type Result,
	rowOf,
} from "@event/domain";
import type { EventDocument } from "./catalog.ts";

export interface EditionContent {
	readonly publishedAt: Instant;
	readonly documents: readonly EventDocument[];
}

export interface EditionRefusal {
	readonly reason: "unknown-area";
	readonly event: EventId;
}

function inIdOrder(left: EventRecord, right: EventRecord): number {
	const [smaller] = [left.id, right.id].sort();
	return smaller === left.id ? -1 : 1;
}

export function editionContent(
	records: readonly EventRecord[],
	areas: AreaTable,
	publishedAt: Instant,
): Result<EditionContent, EditionRefusal> {
	const documents: EventDocument[] = [];
	for (const record of [...records].sort(inIdOrder)) {
		const made = rowOf(record, areas);
		if (!made.ok) {
			return { ok: false, reason: { reason: made.reason, event: record.id } };
		}
		documents.push({ record, areas: made.value.areas });
	}
	return { ok: true, value: { publishedAt, documents } };
}

import type { EventRecord, NamedArea } from "@event/domain";

export interface EventDocument {
	readonly record: EventRecord;
	readonly areas: readonly NamedArea[];
}

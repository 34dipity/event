import type { EventDocument } from "@event/application";
import type { DayNumber, Instant, NamedArea, Row } from "@event/domain";
import type { FilePath } from "./file-path.ts";

export interface IndexEntry {
	readonly kind: "document";
	readonly path: FilePath<EventDocument>;
}

export type IndexPart = Readonly<Record<string, IndexEntry>>;

interface MonthOfShards {
	readonly first: DayNumber;
	readonly shards: readonly FilePath<readonly Row[]>[];
}

export interface Manifest {
	readonly publishedAt: Instant;
	readonly months: readonly MonthOfShards[];
	readonly areas: readonly NamedArea[];
	readonly index: Readonly<Record<string, FilePath<IndexPart>>>;
}

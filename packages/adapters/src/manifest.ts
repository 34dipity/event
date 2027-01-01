import type { EventDocument } from "@event/application";
import type { FilePath } from "./file-path.ts";

interface IndexEntry {
	readonly kind: "document";
	readonly path: FilePath<EventDocument>;
}

export type IndexPart = Readonly<Record<string, IndexEntry>>;

import type { EditionContent, EventDocument } from "@event/application";
import type { EventId } from "@event/domain";
import { type NamedFile, namedFile } from "./file-path.ts";
import type { IndexPart } from "./manifest.ts";

export interface CatalogFiles {
	readonly texts: ReadonlyMap<string, string>;
}

interface WrittenDocument {
	readonly id: EventId;
	readonly file: NamedFile<EventDocument>;
}

async function writtenDocument(
	document: EventDocument,
): Promise<WrittenDocument> {
	const { id } = document.record;
	return { id, file: await namedFile(`events/${id}-`, document) };
}

function writtenPart(
	documents: readonly WrittenDocument[],
): Promise<NamedFile<IndexPart>> {
	const entries = documents.map(
		({ id, file }) => [id, { kind: "document", path: file.path }] as const,
	);
	return namedFile<IndexPart>("index/", Object.fromEntries(entries));
}

export async function catalogFiles(
	content: EditionContent,
): Promise<CatalogFiles> {
	const documents = await Promise.all(content.documents.map(writtenDocument));
	const groups = Map.groupBy(documents, ({ id }) => id.charAt(0));
	const parts = await Promise.all([...groups.values()].map(writtenPart));
	const files = [...documents.map(({ file }) => file), ...parts];
	return { texts: new Map(files.map(({ path, text }) => [path, text])) };
}

import type { EditionContent, EventDocument } from "@event/application";
import { type NamedFile, namedFile } from "./file-path.ts";

export interface CatalogFiles {
	readonly texts: ReadonlyMap<string, string>;
}

function writtenDocument(
	document: EventDocument,
): Promise<NamedFile<EventDocument>> {
	return namedFile(`events/${document.record.id}-`, document);
}

export async function catalogFiles(
	content: EditionContent,
): Promise<CatalogFiles> {
	const files = await Promise.all(content.documents.map(writtenDocument));
	return { texts: new Map(files.map(({ path, text }) => [path, text])) };
}

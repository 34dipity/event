import type {
	EditionContent,
	EventDocument,
	MonthOfRows,
} from "@event/application";
import type { DayNumber, EventId, Row } from "@event/domain";
import { type NamedFile, namedFile } from "./file-path.ts";
import type { IndexPart, Manifest } from "./manifest.ts";
import { pointerTo } from "./pointer.ts";

export interface CatalogFiles {
	readonly texts: ReadonlyMap<string, string>;
	readonly pointer: string;
}

const ROWS_IN_A_SHARD = 200;

interface WrittenDocument {
	readonly id: EventId;
	readonly file: NamedFile<EventDocument>;
}

interface WrittenPart {
	readonly start: string;
	readonly file: NamedFile<IndexPart>;
}

interface WrittenMonth {
	readonly first: DayNumber;
	readonly files: readonly NamedFile<readonly Row[]>[];
}

async function writtenDocument(
	document: EventDocument,
): Promise<WrittenDocument> {
	const { id } = document.record;
	return { id, file: await namedFile(`events/${id}-`, document) };
}

async function writtenPart(
	start: string,
	documents: readonly WrittenDocument[],
): Promise<WrittenPart> {
	const entries = documents.map(
		({ id, file }) => [id, { kind: "document", path: file.path }] as const,
	);
	const part: IndexPart = Object.fromEntries(entries);
	return { start, file: await namedFile("index/", part) };
}

function shardsOf(rows: readonly Row[]): (readonly Row[])[] {
	const length = Math.ceil(rows.length / ROWS_IN_A_SHARD);
	return Array.from({ length }, (_, index) => {
		const first = index * ROWS_IN_A_SHARD;
		return rows.slice(first, first + ROWS_IN_A_SHARD);
	});
}

async function writtenMonth({
	first,
	rows,
}: MonthOfRows): Promise<WrittenMonth> {
	const shards = shardsOf(rows).map((shard) => namedFile("shards/", shard));
	return { first, files: await Promise.all(shards) };
}

export async function catalogFiles(
	content: EditionContent,
): Promise<CatalogFiles> {
	const { publishedAt, areas } = content;
	const documents = await Promise.all(content.documents.map(writtenDocument));
	const starts = new Set(documents.map(({ id }) => id.charAt(0)));
	const parts = await Promise.all(
		[...starts].map((start) => {
			const held = documents.filter(({ id }) => id.startsWith(start));
			return writtenPart(start, held);
		}),
	);
	const months = await Promise.all(content.months.map(writtenMonth));
	const manifest = await namedFile<Manifest>("manifests/", {
		publishedAt,
		months: months.map(({ first, files }) => ({
			first,
			shards: files.map(({ path }) => path),
		})),
		areas,
		index: Object.fromEntries(
			parts.map(({ start, file }) => [start, file.path]),
		),
	});
	const files = [
		...documents.map(({ file }) => file),
		...parts.map(({ file }) => file),
		...months.flatMap((month) => month.files),
		manifest,
	];
	const texts = new Map(files.map(({ path, text }) => [path, text]));
	return { texts, pointer: pointerTo(manifest.path) };
}

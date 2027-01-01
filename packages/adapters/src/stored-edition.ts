import type {
	CatalogFailure,
	Edition,
	PublishedEvent,
} from "@event/application";
import type { Result, Row } from "@event/domain";
import type { FilePath } from "./file-path.ts";
import type { IndexEntry, IndexPart, Manifest } from "./manifest.ts";
import { type ReadFile, storedContent } from "./stored-file.ts";

type Answer<Value> = Promise<Result<Value, CatalogFailure>>;

function keeping<Key, Value>(
	load: (key: Key) => Answer<Value>,
): (key: Key) => Answer<Value> {
	const settled = new Map<Key, Result<Value, CatalogFailure>>();
	return async (key) => {
		const answer = settled.get(key) ?? (await load(key));
		if (answer.ok) {
			settled.set(key, answer);
		}
		return answer;
	};
}

async function joinedRows(
	read: ReadFile,
	shards: readonly FilePath<readonly Row[]>[],
): Answer<readonly Row[]> {
	const answers = await Promise.all(
		shards.map((shard) => storedContent(read, shard)),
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

async function publishedEvent(
	read: ReadFile,
	entry: IndexEntry | undefined,
): Answer<PublishedEvent> {
	if (entry?.kind !== "document") {
		return { ok: true, value: entry ?? { kind: "unknown" } };
	}
	const document = await storedContent(read, entry.path);
	return document.ok
		? { ok: true, value: { kind: "document", document: document.value } }
		: document;
}

export function storedEdition(read: ReadFile, manifest: Manifest): Edition {
	const { publishedAt, months, areas, index } = manifest;
	const shards = new Map(months.map((month) => [month.first, month.shards]));
	const partAt = keeping((path: FilePath<IndexPart>) =>
		storedContent(read, path),
	);
	return {
		publishedAt,
		months: months.map(({ first }) => first),
		areas,
		rows: keeping((month) => joinedRows(read, shards.get(month) ?? [])),
		event: async (id) => {
			const path = index[id.charAt(0)];
			if (path === undefined) {
				return publishedEvent(read, undefined);
			}
			const part = await partAt(path);
			return part.ok ? publishedEvent(read, part.value[id]) : part;
		},
	};
}

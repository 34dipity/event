import type { CatalogFailure, Edition } from "@event/application";
import type { Result, Row } from "@event/domain";
import type { FilePath } from "./file-path.ts";
import type { Manifest } from "./manifest.ts";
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

export function storedEdition(read: ReadFile, manifest: Manifest): Edition {
	const { publishedAt, months, areas } = manifest;
	const shards = new Map(months.map((month) => [month.first, month.shards]));
	return {
		publishedAt,
		months: months.map(({ first }) => first),
		areas,
		rows: keeping((month) => joinedRows(read, shards.get(month) ?? [])),
		event: async () => ({ ok: true, value: { kind: "unknown" } }),
	};
}

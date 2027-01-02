import { createHash } from "node:crypto";
import type { EditionContent } from "@event/application";

export function hashNamed(start: string, text: string): string {
	return `${start}${createHash("sha256").update(text).digest("hex")}.json`;
}

export function expectedFiles(
	{ publishedAt, months, areas, documents }: EditionContent,
	shardEnds: readonly number[] = [200],
): Map<string, string> {
	const files = new Map<string, string>();
	const named = (start: string, held: unknown): string => {
		const text = JSON.stringify(held);
		const path = hashNamed(start, text);
		files.set(path, text);
		return path;
	};
	const entries = documents.map((document) => {
		const { id } = document.record;
		const path = named(`events/${id}-`, document);
		return [id, { kind: "document", path }] as const;
	});
	const starts = new Set(entries.map(([id]) => id.charAt(0)));
	const index = [...starts].map((start) => {
		const part = entries.filter(([id]) => id.startsWith(start));
		return [start, named("index/", Object.fromEntries(part))] as const;
	});
	const written = months.map(({ first, rows }) => ({
		first,
		shards: shardEnds.map((end, place) =>
			named("shards/", rows.slice(shardEnds[place - 1] ?? 0, end)),
		),
	}));
	named("manifests/", {
		publishedAt,
		months: written,
		areas,
		index: Object.fromEntries(index),
	});
	return files;
}

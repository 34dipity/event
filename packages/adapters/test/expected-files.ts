import { createHash } from "node:crypto";
import type { EditionContent } from "@event/application";

export function hashNamed(start: string, text: string): string {
	return `${start}${createHash("sha256").update(text).digest("hex")}.json`;
}

export function expectedFiles(
	{ months, documents }: EditionContent,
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
	for (const start of new Set(entries.map(([id]) => id.charAt(0)))) {
		const part = entries.filter(([id]) => id.startsWith(start));
		named("index/", Object.fromEntries(part));
	}
	for (const { rows } of months) {
		for (const [place, end] of shardEnds.entries()) {
			named("shards/", rows.slice(shardEnds[place - 1] ?? 0, end));
		}
	}
	return files;
}

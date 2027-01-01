import type { Catalog, CatalogFailure, Edition } from "@event/application";
import type { Result } from "@event/domain";
import { POINTER_PATH, pointedManifest } from "./pointer.ts";
import {
	failed,
	type ReadFile,
	storedBytes,
	storedContent,
} from "./stored-file.ts";

async function pointedEdition(
	read: ReadFile,
): Promise<Result<Edition, CatalogFailure>> {
	const bytes = await storedBytes(read, POINTER_PATH);
	if (!bytes.ok) {
		return bytes;
	}
	const pointed = await pointedManifest(bytes.value);
	if (!pointed.ok) {
		return failed(pointed.reason, POINTER_PATH);
	}
	const manifest = await storedContent(read, pointed.value);
	if (!manifest.ok) {
		return manifest;
	}
	const { publishedAt, months, areas } = manifest.value;
	const edition: Edition = {
		publishedAt,
		months: months.map(({ first }) => first),
		areas,
		rows: async () => ({ ok: true, value: [] }),
		event: async () => ({ ok: true, value: { kind: "unknown" } }),
	};
	return { ok: true, value: edition };
}

export function storedCatalog(read: ReadFile): Catalog {
	return { edition: () => pointedEdition(read) };
}

import type { Catalog, CatalogFailure, Edition } from "@event/application";
import type { Result } from "@event/domain";
import { POINTER_PATH, pointedManifest } from "./pointer.ts";
import { failed, type ReadFile, storedBytes } from "./stored-file.ts";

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
	const manifest = await storedBytes(read, pointed.value);
	return manifest.ok ? failed("file-damaged", pointed.value) : manifest;
}

export function storedCatalog(read: ReadFile): Catalog {
	return { edition: () => pointedEdition(read) };
}

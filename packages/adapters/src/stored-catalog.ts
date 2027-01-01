import type {
	Catalog,
	CatalogFailure,
	Clock,
	Edition,
} from "@event/application";
import type { Instant, Result } from "@event/domain";
import { POINTER_PATH, pointedManifest } from "./pointer.ts";
import { storedEdition } from "./stored-edition.ts";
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
	return manifest.ok
		? { ok: true, value: storedEdition(read, manifest.value) }
		: manifest;
}

interface KeptEdition {
	readonly edition: Edition;
	readonly since: Instant;
}

export function storedCatalog(
	read: ReadFile,
	clock: Clock,
	keepForMilliseconds: number,
): Catalog {
	let kept: KeptEdition | undefined;
	return {
		edition: async () => {
			const now = clock.now();
			if (kept && Math.abs(now - kept.since) < keepForMilliseconds) {
				return { ok: true, value: kept.edition };
			}
			const found = await pointedEdition(read);
			if (found.ok) {
				kept = { edition: found.value, since: now };
			}
			return found;
		},
	};
}

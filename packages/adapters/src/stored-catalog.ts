import type {
	Catalog,
	CatalogFailure,
	Clock,
	Edition,
} from "@event/application";
import type { Instant, Result } from "@event/domain";
import type { FilePath } from "./file-path.ts";
import type { Manifest } from "./manifest.ts";
import { POINTER_PATH, pointedManifest } from "./pointer.ts";
import { storedEdition } from "./stored-edition.ts";
import {
	failed,
	type ReadFile,
	storedBytes,
	storedContent,
} from "./stored-file.ts";

interface PointedEdition {
	readonly manifest: FilePath<Manifest>;
	readonly edition: Edition;
}

async function pointedEdition(
	read: ReadFile,
	kept: PointedEdition | undefined,
): Promise<Result<PointedEdition, CatalogFailure>> {
	const bytes = await storedBytes(read, POINTER_PATH);
	if (!bytes.ok) {
		return bytes;
	}
	const pointed = await pointedManifest(bytes.value);
	if (!pointed.ok) {
		return failed(pointed.reason, POINTER_PATH);
	}
	const manifest = pointed.value;
	if (kept?.manifest === manifest) {
		return { ok: true, value: kept };
	}
	const content = await storedContent(read, manifest);
	if (!content.ok) {
		return content;
	}
	const edition = storedEdition(read, content.value);
	return { ok: true, value: { manifest, edition } };
}

interface KeptEdition extends PointedEdition {
	readonly since: Instant;
}

export function storedCatalog(
	read: ReadFile,
	clock: Clock,
	keepForMilliseconds: number,
): Catalog {
	let kept: KeptEdition | undefined;
	const keep = (
		{ manifest, edition }: PointedEdition,
		since: Instant,
	): Result<Edition, never> => {
		kept = { manifest, edition, since };
		return { ok: true, value: edition };
	};
	return {
		edition: async (wanted) => {
			const now = clock.now();
			const held = wanted === "kept" ? kept : undefined;
			if (held && Math.abs(now - held.since) < keepForMilliseconds) {
				return { ok: true, value: held.edition };
			}
			const found = await pointedEdition(read, kept);
			if (found.ok) {
				return keep(found.value, now);
			}
			const isSilent = found.reason.kind === "unreachable";
			const lasting = wanted === "kept" && isSilent ? kept : undefined;
			return lasting === undefined ? found : keep(lasting, now);
		},
	};
}

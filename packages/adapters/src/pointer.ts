import type { CatalogFailure } from "@event/application";
import type { Result } from "@event/domain";
import { type FilePath, parsed } from "./file-path.ts";
import type { Manifest } from "./manifest.ts";

export const POINTER_PATH = "current.json";

const FORMAT = 1;
const MANIFEST_PATH = /^manifests\/[0-9a-f]{64}\.json$/;

export function pointerTo(manifest: FilePath<Manifest>): string {
	return JSON.stringify({ format: FORMAT, manifest });
}

function field(value: unknown, name: string): unknown {
	return typeof value === "object" && value !== null
		? Reflect.get(value, name)
		: undefined;
}

function isManifestPath(value: unknown): value is FilePath<Manifest> {
	return typeof value === "string" && MANIFEST_PATH.test(value);
}

export async function pointedManifest(
	bytes: ArrayBuffer,
): Promise<Result<FilePath<Manifest>, CatalogFailure["kind"]>> {
	const pointer = await parsed(bytes);
	const format = field(pointer, "format");
	if (typeof format === "number" && format !== FORMAT) {
		return { ok: false, reason: "format-unknown" };
	}
	const manifest = field(pointer, "manifest");
	return format === FORMAT && isManifestPath(manifest)
		? { ok: true, value: manifest }
		: { ok: false, reason: "file-damaged" };
}

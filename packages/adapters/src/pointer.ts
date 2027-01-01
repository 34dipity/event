import type { CatalogFailure } from "@event/application";
import type { Result } from "@event/domain";
import { type FilePath, parsed } from "./file-path.ts";
import type { Manifest } from "./manifest.ts";

export const POINTER_PATH = "current.json";

const FORMAT = 1;

export function pointerTo(manifest: FilePath<Manifest>): string {
	return JSON.stringify({ format: FORMAT, manifest });
}

function field(value: unknown, name: string): unknown {
	return typeof value === "object" && value !== null
		? Reflect.get(value, name)
		: undefined;
}

export async function pointedManifest(
	bytes: ArrayBuffer,
): Promise<Result<FilePath<Manifest>, CatalogFailure["kind"]>> {
	const format = field(await parsed(bytes), "format");
	return typeof format === "number" && format !== FORMAT
		? { ok: false, reason: "format-unknown" }
		: { ok: false, reason: "file-damaged" };
}

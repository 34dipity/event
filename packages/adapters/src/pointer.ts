import type { FilePath } from "./file-path.ts";
import type { Manifest } from "./manifest.ts";

export const POINTER_PATH = "current.json";

const FORMAT = 1;

export function pointerTo(manifest: FilePath<Manifest>): string {
	return JSON.stringify({ format: FORMAT, manifest });
}

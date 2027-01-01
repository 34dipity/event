import type { CatalogFailure } from "@event/application";
import type { Result } from "@event/domain";

export type ReadFile = (path: string) => Promise<ArrayBuffer | undefined>;

export function failed(
	kind: CatalogFailure["kind"],
	file: string,
	cause?: unknown,
): { readonly ok: false; readonly reason: CatalogFailure } {
	return { ok: false, reason: { kind, file, cause } };
}

export async function storedBytes(
	read: ReadFile,
	file: string,
): Promise<Result<ArrayBuffer, CatalogFailure>> {
	try {
		const value = await read(file);
		return value === undefined
			? failed("file-missing", file)
			: { ok: true, value };
	} catch (cause) {
		return failed("unreachable", file, cause);
	}
}

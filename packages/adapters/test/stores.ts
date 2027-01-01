import type { CatalogFailure } from "@event/application";
import type { Result } from "@event/domain";
import type { CatalogFiles, ReadFile } from "../src/index.ts";

type Bytes = Uint8Array<ArrayBuffer>;

interface Store {
	readonly files: Map<string, Bytes>;
	readonly read: ReadFile;
}

function bytesOf(text: string): Bytes {
	return Uint8Array.from(new TextEncoder().encode(text));
}

export function storeOf({ texts, pointer }: CatalogFiles): Store {
	const files = new Map(
		[...texts, ["current.json", pointer] as const].map(([path, text]) => [
			path,
			bytesOf(text),
		]),
	);
	return { files, read: async (path) => files.get(path)?.slice().buffer };
}

export async function failureOf(
	answer: Promise<Result<unknown, CatalogFailure>>,
): Promise<string> {
	const result = await answer;
	return result.ok
		? "no failure"
		: `${result.reason.kind} ${result.reason.file}`;
}

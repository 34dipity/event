import type {
	CatalogFailure,
	Edition,
	EditionContent,
} from "@event/application";
import type { Result } from "@event/domain";
import * as adapters from "../src/index.ts";
import { accepted, known } from "./contents.ts";

type Bytes = Uint8Array<ArrayBuffer>;

interface Store {
	readonly files: Map<string, Bytes>;
	readonly read: adapters.ReadFile;
	readonly readsSinceLastTime: () => string;
}

function bytesOf(text: string): Bytes {
	return Uint8Array.from(new TextEncoder().encode(text));
}

function kindOf(path: string): string {
	return path.replace(/[/.].*$/, "");
}

export function storeOf({ texts, pointer }: adapters.CatalogFiles): Store {
	const files = new Map(
		[...texts, ["current.json", pointer] as const].map(([path, text]) => [
			path,
			bytesOf(text),
		]),
	);
	const reads: string[] = [];
	return {
		files,
		read: async (path) => {
			reads.push(path);
			return files.get(path)?.slice().buffer;
		},
		readsSinceLastTime: () => reads.splice(0).map(kindOf).join(" "),
	};
}

export async function storeWith(content: EditionContent): Promise<Store> {
	return storeOf(await adapters.catalogFiles(content));
}

export function pathIn({ files }: Store, kind: string): string {
	return known([...files.keys()].find((path) => kindOf(path) === kind));
}

export async function keptEdition({ read }: Store): Promise<Edition> {
	return accepted(await adapters.storedCatalog(read).edition("kept"));
}

export async function failureOf(
	answer: Promise<Result<unknown, CatalogFailure>>,
): Promise<string> {
	const result = await answer;
	return result.ok
		? "no failure"
		: `${result.reason.kind} ${result.reason.file}`;
}

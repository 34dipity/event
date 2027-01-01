import type {
	Catalog,
	CatalogFailure,
	Clock,
	Edition,
	EditionContent,
} from "@event/application";
import { instant, type Result } from "@event/domain";
import * as adapters from "../src/index.ts";
import { accepted, known } from "./contents.ts";

export type Bytes = Uint8Array<ArrayBuffer>;

export interface Store {
	readonly files: Map<string, Bytes>;
	readonly silent: Map<string, Error>;
	readonly read: adapters.ReadFile;
	readonly readsSinceLastTime: () => string;
}

export function bytesOf(text: string): Bytes {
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
	const silent: Store["silent"] = new Map();
	const reads: string[] = [];
	return {
		files,
		silent,
		read: async (path) => {
			reads.push(path);
			const error = silent.get(path);
			if (error !== undefined) {
				throw error;
			}
			return files.get(path)?.slice().buffer;
		},
		readsSinceLastTime: () => reads.splice(0).map(kindOf).join(" "),
	};
}

export async function storeWith(content: EditionContent): Promise<Store> {
	return storeOf(await adapters.catalogFiles(content));
}

export async function publish(
	store: Store,
	content: EditionContent,
): Promise<void> {
	const { files } = await storeWith(content);
	for (const [path, bytes] of files) {
		store.files.set(path, bytes);
	}
}

export function pathsIn({ files }: Store, kind: string): string[] {
	return [...files.keys()].filter((path) => kindOf(path) === kind);
}

export function pathIn(store: Store, kind: string): string {
	return known(pathsIn(store, kind)[0]);
}

interface TestClock extends Clock {
	time: number;
}

export function clockFrom(time: number): TestClock {
	const clock: TestClock = { time, now: () => known(instant(clock.time)) };
	return clock;
}

export const KEEP_FOR = 60_000;

export function catalogOver({ read }: Store, clock = clockFrom(0)): Catalog {
	return adapters.storedCatalog(read, clock, KEEP_FOR);
}

export async function keptEdition(store: Store): Promise<Edition> {
	return accepted(await catalogOver(store).edition("kept"));
}

export async function failureOf(
	answer: Promise<Result<unknown, CatalogFailure>>,
): Promise<string> {
	const result = await answer;
	return result.ok
		? "no failure"
		: `${result.reason.kind} ${result.reason.file}`;
}

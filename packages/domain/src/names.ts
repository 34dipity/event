import { assume, type Brand } from "./brand.ts";
import type { Reading } from "./reading.ts";
import type { Line } from "./text.ts";

export type Names<Name extends Line | Reading> = Brand<
	readonly Name[],
	"Names"
>;

export function names<Name extends Line | Reading>(
	list: readonly Name[],
): Names<Name> | undefined {
	return new Set(list).size < list.length ? undefined : assume([...list]);
}

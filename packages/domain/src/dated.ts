import { assume, type Brand } from "./brand.ts";
import { MINUTES_IN_A_DAY } from "./minute-of-day.ts";
import type { Occurrence } from "./occurrence.ts";
import { accept, type Result, refuse } from "./result.ts";

interface DatedFields {
	readonly kind: "dated";
	readonly occurrences: readonly [Occurrence, ...Occurrence[]];
}

export type Dated = Brand<DatedFields, "Dated">;

export type DatedRefusal =
	"no-occurrence" | "repeated-occurrence" | "repeated-key";

const AFTER_THE_LAST_MINUTE = 47 * 60 + 59.5;

function placeInDay(held: Occurrence): number {
	return held.start ?? AFTER_THE_LAST_MINUTE;
}

function inOrder(left: Occurrence, right: Occurrence): number {
	return left.day - right.day || placeInDay(left) - placeInDay(right);
}

function repeats(values: readonly (number | string)[]): boolean {
	return new Set(values).size < values.length;
}

function repetition(
	occurrences: readonly Occurrence[],
): DatedRefusal | undefined {
	const instants = occurrences.map(
		(held) => held.day * MINUTES_IN_A_DAY + placeInDay(held),
	);
	if (repeats(instants)) {
		return "repeated-occurrence";
	}
	const keys = occurrences.map((held) => held.key);
	return repeats(keys) ? "repeated-key" : undefined;
}

export function dated(
	occurrences: readonly Occurrence[],
): Result<Dated, DatedRefusal> {
	const [first, ...later] = [...occurrences].sort(inOrder);
	if (first === undefined) {
		return refuse("no-occurrence");
	}
	const refusal = repetition(occurrences);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const made: Dated = assume({ kind: "dated", occurrences: [first, ...later] });
	return accept(made);
}

import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";
import { lengthOf, type Span } from "./span.ts";
import { type SpanRefusal, spanRefusal } from "./span-refusal.ts";

export type Spanned = Brand<Span & { readonly kind: "spanned" }, "Spanned">;

function kept(span: Span): Spanned {
	const { firstDay, lastDay, start, end, lastEntry, status } = span;
	const ascending = (left: number, right: number): number => left - right;
	const closedDays = span.closedDays?.slice().sort(ascending);
	const cancelledDays = [...span.cancelledDays].sort(ascending);
	const specialHours = [...span.specialHours].sort(
		(left, right) => left.day - right.day,
	);
	const period = { firstDay, lastDay, closedDays, cancelledDays };
	const hours = { start, end, lastEntry, specialHours };
	const previous = span.previous.map((each) => {
		return { firstDay: each.firstDay, lastDay: each.lastDay };
	});
	return assume({ kind: "spanned", ...period, ...hours, status, previous });
}

export function spanning(span: Span): Result<Spanned, SpanRefusal> {
	const refusal = spanRefusal(span);
	return refusal === undefined ? accept(kept(span)) : refuse(refusal);
}

const SHORTEST_RUN_IN_DAYS = 8;

export function isRun(span: Spanned): boolean {
	return lengthOf(span) >= SHORTEST_RUN_IN_DAYS;
}

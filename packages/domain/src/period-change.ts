import { periodProvesAnotherStart } from "./previous.ts";
import type { Spanned } from "./spanned.ts";

export type PeriodChange = "extended" | "shortened";

export function periodChange(span: Spanned): PeriodChange | undefined {
	const stated =
		span.previous.filter((each) => each.lastDay !== undefined).at(-1) ?? span;
	if (periodProvesAnotherStart(stated, span.firstDay)) {
		return undefined;
	}
	const added = span.lastDay - (stated.lastDay ?? span.lastDay);
	if (added > 0) {
		return "extended";
	}
	return added < 0 ? "shortened" : undefined;
}

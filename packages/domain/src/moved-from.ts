import type { Occurrence } from "./occurrence.ts";
import {
	type Moment,
	momentProvesAnotherStart,
	type Period,
	periodProvesAnotherStart,
} from "./previous.ts";
import type { Spanned } from "./spanned.ts";

export function momentsMovedFrom(held: Occurrence): readonly Moment[] {
	return held.previous.filter((each) => momentProvesAnotherStart(each, held));
}

export function periodsMovedFrom(span: Spanned): readonly Period[] {
	return span.previous.filter((each) =>
		periodProvesAnotherStart(each, span.firstDay),
	);
}

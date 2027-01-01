import { deepStrictEqual, strictEqual } from "node:assert/strict";
import * as domain from "../../src/index.ts";
import { reasonOf } from "../schedule-values.ts";
import { changeOf, keptFrom, openDaysOf, runs } from "./span-model.ts";
import { reasonFor } from "./span-rules.ts";

export function judged(span: domain.Span): string {
	const made = domain.spanning(span);
	const reason = reasonOf(made);
	strictEqual(reason, reasonFor(span));
	if (made.ok) {
		const { value } = made;
		deepStrictEqual(value, keptFrom(span));
		deepStrictEqual(domain.openDays(value), openDaysOf(span));
		strictEqual(domain.isRun(value), runs(span));
		strictEqual(domain.periodChange(value), changeOf(span));
	}
	return reason;
}

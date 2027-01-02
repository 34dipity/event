import { ok } from "node:assert/strict";
import type { Result } from "@event/domain";

export function accepted<Value, Reason>(made: Result<Value, Reason>): Value {
	ok(made.ok);
	return made.value;
}

export function known<Value>(value: Value | undefined): Value {
	ok(value !== undefined);
	return value;
}

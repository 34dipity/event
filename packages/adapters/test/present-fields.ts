import { strictEqual } from "node:assert/strict";

export function presentFields(value: unknown): unknown {
	if (typeof value !== "object" || value === null) {
		return value;
	}
	if (Array.isArray(value)) {
		return value.map(presentFields);
	}
	strictEqual(Object.getPrototypeOf(value), Object.prototype);
	return Object.fromEntries(
		Object.entries(value)
			.filter(([, held]) => held !== undefined)
			.map(([name, held]) => [name, presentFields(held)]),
	);
}

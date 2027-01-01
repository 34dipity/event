import type { Result } from "@event/domain";

export function accepted<Value>(made: Result<Value, string>): Value {
	if (!made.ok) {
		throw new Error(`The domain refuses a value of a sample: ${made.reason}.`);
	}
	return made.value;
}

export function known<Value>(made: Value | undefined): Value {
	if (made === undefined) {
		throw new Error("The domain refuses a value of a sample.");
	}
	return made;
}

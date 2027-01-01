export type Result<Value, Reason> =
	| { readonly ok: true; readonly value: Value }
	| { readonly ok: false; readonly reason: Reason };

export function accept<Value>(value: Value): Result<Value, never> {
	return { ok: true, value };
}

export function refuse<Reason>(reason: Reason): Result<never, Reason> {
	return { ok: false, reason };
}

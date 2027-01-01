import { type Line, type LineRefusal, line, type Result } from "@event/domain";

export interface ListProblem<Reason> {
	readonly line: number;
	readonly reason: Reason;
}

export type FormRefusal =
	| "wrong-header"
	| "line-feed-missing"
	| "quotation-mark"
	| "not-two-fields"
	| `name-${LineRefusal}`
	| "no-entry";

export interface Entry<Key> {
	readonly line: number;
	readonly key: Key;
	readonly name: Line;
}

export type Entries<Key> = readonly [Entry<Key>, ...Entry<Key>[]];

interface ListForm<Key, KeyRefusal> {
	readonly header: string;
	readonly keyIn: (field: string) => Key | undefined;
	readonly keyRefusal: KeyRefusal;
}

const AFTER_A_LINE_FEED = /(?<=\n)/;

export function refusedAt<Reason extends string>(
	at: number,
	reason: Reason,
): Result<never, ListProblem<Reason>> {
	return { ok: false, reason: { line: at, reason } };
}

function rowRefusal(row: string): FormRefusal | undefined {
	if (!row.endsWith("\n")) {
		return "line-feed-missing";
	}
	if (row.includes('"')) {
		return "quotation-mark";
	}
	return row.split(",").length === 2 ? undefined : "not-two-fields";
}

function entryIn<Key, KeyRefusal extends string>(
	row: string,
	at: number,
	{ keyIn, keyRefusal }: ListForm<Key, KeyRefusal>,
): Result<Entry<Key>, ListProblem<FormRefusal | KeyRefusal>> {
	const refusal = rowRefusal(row);
	if (refusal !== undefined) {
		return refusedAt(at, refusal);
	}
	const comma = row.indexOf(",");
	const key = keyIn(row.slice(0, comma));
	if (key === undefined) {
		return refusedAt(at, keyRefusal);
	}
	const name = line(row.slice(comma + 1, -1));
	return name.ok
		? { ok: true, value: { line: at, key, name: name.value } }
		: refusedAt(at, `name-${name.reason}`);
}

export function readEntries<Key, KeyRefusal extends string>(
	text: string,
	form: ListForm<Key, KeyRefusal>,
): Result<Entries<Key>, ListProblem<FormRefusal | KeyRefusal>> {
	const [header, ...rows] = text.split(AFTER_A_LINE_FEED);
	if (header !== `${form.header}\n`) {
		return refusedAt(1, "wrong-header");
	}
	const entries: Entry<Key>[] = [];
	for (const [index, row] of rows.entries()) {
		const read = entryIn(row, index + 2, form);
		if (!read.ok) {
			return read;
		}
		entries.push(read.value);
	}
	const [first, ...others] = entries;
	return first === undefined
		? refusedAt(1, "no-entry")
		: { ok: true, value: [first, ...others] };
}

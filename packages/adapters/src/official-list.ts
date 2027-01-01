import { type Line, type LineRefusal, line, type Result } from "@event/domain";

export interface ListProblem<Reason> {
	readonly line: number;
	readonly reason: Reason;
}

export type FormRefusal = `name-${LineRefusal}`;

export interface Entry<Key> {
	readonly line: number;
	readonly key: Key;
	readonly name: Line;
}

interface ListForm<Key, KeyRefusal> {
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

function entryIn<Key, KeyRefusal extends string>(
	row: string,
	at: number,
	{ keyIn, keyRefusal }: ListForm<Key, KeyRefusal>,
): Result<Entry<Key>, ListProblem<FormRefusal | KeyRefusal>> {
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
): Result<readonly Entry<Key>[], ListProblem<FormRefusal | KeyRefusal>> {
	const [, ...rows] = text.split(AFTER_A_LINE_FEED);
	const entries: Entry<Key>[] = [];
	for (const [index, row] of rows.entries()) {
		const read = entryIn(row, index + 2, form);
		if (!read.ok) {
			return read;
		}
		entries.push(read.value);
	}
	return { ok: true, value: entries };
}

export function everyList<Item>(
	items: readonly Item[],
	longest: number,
): (readonly Item[])[] {
	const lists: (readonly Item[])[] = [[]];
	for (const list of lists) {
		if (list.length < longest) {
			lists.push(...items.map((item) => [...list, item]));
		}
	}
	return lists.slice(1);
}

export function refused(index: number, reason: string): object {
	return { ok: false, reason: { line: index + 2, reason } };
}

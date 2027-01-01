export function arrangements<Item>(
	items: readonly Item[],
	length: number,
): Item[][] {
	return length === 0
		? [[]]
		: arrangements(items, length - 1).flatMap((list) =>
				items.map((item) => [...list, item]),
			);
}

export function countsOf<Value>(
	values: readonly Value[],
	judged: (value: Value) => string,
): object {
	const groups = [...Map.groupBy(values, judged)];
	return Object.fromEntries(groups.map(([name, each]) => [name, each.length]));
}

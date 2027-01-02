export function grouped(values: readonly number[]): unknown {
	return Map.groupBy(values.toSorted(), String);
}

import type { Result } from "@event/domain";
import type { Entry } from "./official-list.ts";

export function refusedLine<Key, Value, Reason>(
	reason: Reason,
	order: readonly Entry<Key>[],
	judge: (entries: readonly Entry<Key>[]) => Result<Value, Reason>,
): number {
	const halves = Array.from(order.length.toString(2), (_, place) => 2 ** place);
	const above = halves.reduceRight((count, half) => {
		const made = judge(order.slice(0, count + half));
		const found = made.ok ? undefined : made.reason;
		return found === reason ? count : count + half;
	}, 0);
	return order.slice(0, above + 1).reduce((_, last) => last).line;
}

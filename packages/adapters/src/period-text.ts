import type { DayNumber, Span } from "@event/domain";
import { dayText } from "./day-text.ts";

type Lasting = Pick<Span, "firstDay" | "lastDay">;

export function periodText(period: Lasting, today: DayNumber): string {
	const { firstDay, lastDay } = period;
	const opening = dayText(firstDay, today);
	return firstDay === lastDay
		? opening
		: `${opening}〜${dayText(lastDay, firstDay)}`;
}

import type { DayNumber, Span } from "@event/domain";
import { dayPartsWithYear, dayText, withWeekday } from "./day-text.ts";

type Lasting = Pick<Span, "firstDay" | "lastDay">;

function periodFrom(opening: string, { firstDay, lastDay }: Lasting): string {
	return firstDay === lastDay
		? opening
		: `${opening}〜${dayText(lastDay, firstDay)}`;
}

export function periodText(period: Lasting, today: DayNumber): string {
	return periodFrom(dayText(period.firstDay, today), period);
}

export function periodTextWithYear(period: Lasting): string {
	return periodFrom(withWeekday(dayPartsWithYear(period.firstDay)), period);
}

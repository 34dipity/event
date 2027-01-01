import {
	type DayNumber,
	type Occurrence,
	type Period,
	type PeriodChange,
	periodChange,
	type Spanned,
} from "@event/domain";
import { dayText } from "./day-text.ts";
import { timeText } from "./hours-text.ts";
import { periodText } from "./period-text.ts";
import { statusText } from "./status-text.ts";

const SENTENCES: Readonly<Record<PeriodChange, string>> = {
	extended: "会期が延長されました。",
	shortened: "会期が短縮されました。",
};

export function changeText(span: Spanned): string | undefined {
	if (span.status === "rescheduled") {
		return "日程が変更されました。";
	}
	const change = periodChange(span);
	return statusText(span.status) ?? (change && SENTENCES[change]);
}

function earlierText(
	earlier: Period,
	current: DayNumber,
	today: DayNumber,
): string {
	const { firstDay = current, lastDay } = earlier;
	if (lastDay === undefined) {
		return `${dayText(firstDay, today)}から`;
	}
	return firstDay === current
		? `${dayText(lastDay, today)}まで`
		: periodText({ firstDay, lastDay }, today);
}

export function earlierPeriodTexts(
	span: Spanned,
	today: DayNumber,
): readonly string[] {
	return span.previous.map(
		(each) => `変更前: ${earlierText(each, span.firstDay, today)}`,
	);
}

export function earlierMomentTexts(
	held: Occurrence,
	today: DayNumber,
): readonly string[] {
	return held.previous.map(({ day, start }) => {
		const time = start === undefined ? "" : timeText(start);
		return `変更前: ${dayText(day, today)}${time}`;
	});
}

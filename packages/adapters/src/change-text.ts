import { type PeriodChange, periodChange, type Spanned } from "@event/domain";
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

import type {
	Booking,
	BookingDays,
	BookingFields,
	BookingMarker,
	Schedule,
} from "@event/domain";
import { daysTextWithoutWeekdays } from "./days-text.ts";
import { periodOf } from "./schedule-period.ts";

const MARKERS: Readonly<Record<BookingMarker, string>> = {
	required: "要予約",
	requiredOnSomeDays: "一部要予約",
	offered: "予約あり",
};

export function bookingMarkerText(marker: BookingMarker): string {
	return MARKERS[marker];
}

type RuleOfDays = Extract<BookingFields, { days: BookingDays }>["rule"];
type RuleWithoutDays = Exclude<BookingFields["rule"], RuleOfDays>;
type UnlistedDays = Exclude<BookingDays["kind"], "listed">;

const WITHOUT_DAYS: Readonly<Record<RuleWithoutDays, string>> = {
	optional: "可能（予約なしでも入場可）",
	notNeeded: "不要",
};

const WITH_UNLISTED_DAYS: Readonly<
	Record<RuleOfDays, Readonly<Record<UnlistedDays, string>>>
> = {
	required: {
		every: "必要",
		unnamed: "一部の日は必要（日は公式ページで確認）",
	},
	offered: {
		every: "受付あり",
		unnamed: "一部の日に受付あり（日は公式ページで確認）",
	},
};

const AFTER_LISTED_DAYS: Readonly<Record<RuleOfDays, string>> = {
	required: "のみ必要",
	offered: "のみ受付",
};

export function bookingText(held: Booking, schedule: Schedule): string {
	if (!("days" in held)) {
		return WITHOUT_DAYS[held.rule];
	}
	const { rule, days } = held;
	if (days.kind !== "listed") {
		return WITH_UNLISTED_DAYS[rule][days.kind];
	}
	const listed = daysTextWithoutWeekdays(days.listed, periodOf(schedule));
	return `${listed}${AFTER_LISTED_DAYS[rule]}`;
}

import { assume, type Brand } from "./brand.ts";
import { type DayNumber, daysFrom } from "./calendar.ts";
import type { Dated } from "./dated.ts";
import { type DayHoursFields, timeRefusal } from "./hours.ts";
import { MINUTES_IN_A_DAY } from "./minute-of-day.ts";
import { accept, type Result, refuse } from "./result.ts";
import { hoursOn, lengthOf, type Span, statedClosures } from "./span.ts";
import {
	listedRefusal,
	outside,
	repeats,
	type SpanRefusal,
} from "./span-refusal.ts";
import type { Status } from "./status.ts";

export type Spanned = Brand<Span & { readonly kind: "spanned" }, "Spanned">;

export type Schedule = Dated | Spanned;

const LONGEST_SPAN_IN_DAYS = 3660;

function lengthRefusal(span: Span): SpanRefusal | undefined {
	const days = lengthOf(span);
	if (days < 1) {
		return "last-before-first";
	}
	if (days === 1) {
		return "single-day";
	}
	return days > LONGEST_SPAN_IN_DAYS ? "too-long" : undefined;
}

function closureRefusal(span: Span): SpanRefusal | undefined {
	const closed = statedClosures(span);
	if (closed.some((day) => outside(span, day))) {
		return "closed-day-outside-span";
	}
	if (repeats(closed)) {
		return "closed-day-repeated";
	}
	const ends = [span.firstDay, span.lastDay];
	const shut = ends.some((day) => closed.includes(day));
	return shut ? "boundary-day-closed" : undefined;
}

function opensOn(span: Span, day: number): boolean {
	const closed = statedClosures(span).some((each) => each === day);
	return !(closed || outside(span, day));
}

function startsWithTheNextDay(span: Span, day: number): boolean {
	const next = hoursOn(span, day + 1).start ?? Number.NaN;
	const both = opensOn(span, day) && opensOn(span, day + 1);
	return both && hoursOn(span, day).start === next + MINUTES_IN_A_DAY;
}

function startRefusal(span: Span): SpanRefusal | undefined {
	const shared = span.specialHours.some(
		({ day }) =>
			startsWithTheNextDay(span, day - 1) || startsWithTheNextDay(span, day),
	);
	return shared ? "start-repeated" : undefined;
}

function periodRefusal({ previous }: Span): SpanRefusal | undefined {
	if (previous.some((each) => (each.firstDay ?? each.lastDay) === undefined)) {
		return "previous-unstated";
	}
	const reversed = previous.some(
		({ firstDay = -Infinity, lastDay = Infinity }) => lastDay < firstDay,
	);
	return reversed ? "previous-reversed" : undefined;
}

function spanRefusal(span: Span): SpanRefusal | undefined {
	const specialDays = span.specialHours.map((each) => each.day);
	return (
		lengthRefusal(span) ??
		closureRefusal(span) ??
		timeRefusal(span) ??
		listedRefusal(span, "special", specialDays) ??
		startRefusal(span) ??
		listedRefusal(span, "cancelled", span.cancelledDays) ??
		periodRefusal(span)
	);
}

export interface OpenDay extends DayHoursFields {
	readonly status: Status;
}

export function openDays(span: Spanned): OpenDay[] {
	const closed = statedClosures(span);
	return daysFrom(span.firstDay, lengthOf(span))
		.filter((day) => !closed.includes(day))
		.map((day) => {
			const { start, end, lastEntry } = hoursOn(span, day);
			return { day, start, end, lastEntry, status: span.status };
		});
}

function kept(span: Span): Spanned {
	const { firstDay, lastDay, start, end, lastEntry, status } = span;
	const ascending = (left: number, right: number): number => left - right;
	const closedDays = span.closedDays?.slice().sort(ascending);
	const cancelledDays = [...span.cancelledDays].sort(ascending);
	const specialHours = [...span.specialHours].sort(
		(left, right) => left.day - right.day,
	);
	const period = { firstDay, lastDay, closedDays, cancelledDays };
	const hours = { start, end, lastEntry, specialHours };
	const previous = span.previous.map((each) => {
		return { firstDay: each.firstDay, lastDay: each.lastDay };
	});
	return assume({ kind: "spanned", ...period, ...hours, status, previous });
}

export function spanning(span: Span): Result<Spanned, SpanRefusal> {
	const refusal = spanRefusal(span);
	return refusal === undefined ? accept(kept(span)) : refuse(refusal);
}

const SHORTEST_RUN_IN_DAYS = 8;

export function isRun(span: Spanned): boolean {
	return lengthOf(span) >= SHORTEST_RUN_IN_DAYS;
}

export interface DayRange {
	readonly first: DayNumber;
	readonly last: DayNumber;
}

export function meets(schedule: Schedule, range: DayRange): boolean {
	const within = (day: DayNumber, first: number, last: number): boolean =>
		day >= first && day <= last;
	if (schedule.kind === "dated") {
		return schedule.occurrences.some((each) =>
			within(each.day, range.first, range.last),
		);
	}
	const first = Math.max(schedule.firstDay, range.first);
	const last = Math.min(schedule.lastDay, range.last);
	const closed = statedClosures(schedule);
	const shut = closed.filter((day) => within(day, first, last));
	return last - first + 1 > shut.length;
}

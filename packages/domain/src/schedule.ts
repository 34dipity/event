import { assume, type Brand } from "./brand.ts";
import { type DayNumber, daysFrom } from "./calendar.ts";
import { accept, type Result, refuse } from "./result.ts";

export type MinuteOfDay = Brand<number, "MinuteOfDay">;

const MINUTES_IN_A_DAY = 1440;
const MINUTES_IN_TWO_DAYS = 2 * MINUTES_IN_A_DAY;

function isMinuteOfDay(value: number): value is MinuteOfDay {
	return Number.isInteger(value) && value >= 0 && value < MINUTES_IN_TWO_DAYS;
}

export function minuteOfDay(
	hour: number,
	minute: number,
): MinuteOfDay | undefined {
	const whole = Number.isInteger(hour) && Number.isInteger(minute);
	const total = hour * 60 + minute + 0;
	const known = whole && minute >= 0 && minute < 60 && isMinuteOfDay(total);
	return known ? total : undefined;
}

export interface Moment {
	readonly day: DayNumber;
	readonly start: MinuteOfDay | undefined;
}

export type Status =
	| { readonly kind: "scheduled" | "cancelled" | "postponed" | "movedOnline" }
	| { readonly kind: "rescheduled"; readonly replaced: Moment };

function copied(status: Status): Status {
	if (status.kind !== "rescheduled") {
		return { kind: status.kind };
	}
	const { day, start } = status.replaced;
	return { kind: status.kind, replaced: { day, start } };
}

export interface Hours {
	readonly start: MinuteOfDay | undefined;
	readonly end: MinuteOfDay | undefined;
	readonly lastEntry: MinuteOfDay | undefined;
}

export interface DayHoursFields extends Hours {
	readonly day: DayNumber;
}

export type DayHours = Brand<DayHoursFields, "DayHours">;

export interface OccurrenceFields extends DayHoursFields {
	readonly status: Status;
}

export type Occurrence = Brand<OccurrenceFields, "Occurrence">;

export type TimeRefusal =
	| "end-without-start"
	| "end-not-after-start"
	| "last-entry-without-start"
	| "last-entry-not-after-start"
	| "last-entry-after-end";

function endRefusal(hours: Hours): TimeRefusal | undefined {
	if (hours.end === undefined) {
		return undefined;
	}
	if (hours.start === undefined) {
		return "end-without-start";
	}
	return hours.end > hours.start ? undefined : "end-not-after-start";
}

function entryRefusal(hours: Hours): TimeRefusal | undefined {
	const { start, end, lastEntry } = hours;
	if (lastEntry === undefined) {
		return undefined;
	}
	if (start === undefined) {
		return "last-entry-without-start";
	}
	if (lastEntry <= start) {
		return "last-entry-not-after-start";
	}
	return lastEntry > (end ?? lastEntry) ? "last-entry-after-end" : undefined;
}

function timeRefusal(hours: Hours): TimeRefusal | undefined {
	return endRefusal(hours) ?? entryRefusal(hours);
}

export function dayHours(
	fields: DayHoursFields,
): Result<DayHours, TimeRefusal> {
	const refusal = timeRefusal(fields);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const { day, start, end, lastEntry } = fields;
	const made: DayHours = assume({ day, start, end, lastEntry });
	return accept(made);
}

export function occurrence(
	fields: OccurrenceFields,
): Result<Occurrence, TimeRefusal> {
	const refusal = timeRefusal(fields);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const { day, start, end, lastEntry } = fields;
	const status = copied(fields.status);
	const made: Occurrence = assume({ day, start, end, lastEntry, status });
	return accept(made);
}

interface DatedFields {
	readonly kind: "dated";
	readonly occurrences: readonly Occurrence[];
}

export type Dated = Brand<DatedFields, "Dated">;

export type DatedRefusal = "no-occurrence" | "repeated-occurrence";

const BEFORE_THE_FIRST_MINUTE = -0.5;

function placeInDay(held: Occurrence): number {
	return held.start ?? BEFORE_THE_FIRST_MINUTE;
}

function inOrder(left: Occurrence, right: Occurrence): number {
	return left.day - right.day || placeInDay(left) - placeInDay(right);
}

function repeats(occurrences: readonly Occurrence[]): boolean {
	const instants = occurrences.map(
		(held) => held.day * MINUTES_IN_A_DAY + placeInDay(held),
	);
	return new Set(instants).size < occurrences.length;
}

function gather(occurrences: readonly Occurrence[]): Dated {
	const fields: DatedFields = { kind: "dated", occurrences };
	return assume(fields);
}

export function dated(
	occurrences: readonly Occurrence[],
): Result<Dated, DatedRefusal> {
	const ordered = [...occurrences].sort(inOrder);
	if (ordered.length === 0) {
		return refuse("no-occurrence");
	}
	if (repeats(ordered)) {
		return refuse("repeated-occurrence");
	}
	return accept(gather(ordered));
}

export interface Span extends Hours {
	readonly firstDay: DayNumber;
	readonly lastDay: DayNumber;
	readonly closedDays: readonly DayNumber[] | undefined;
	readonly specialHours: readonly DayHours[];
	readonly status: Status;
}

export type Run = Brand<Span & { readonly kind: "run" }, "Run">;

export type Schedule = Dated | Run;

export type SpanRefusal =
	| TimeRefusal
	| "last-before-first"
	| "closed-day-outside-span"
	| "closed-day-repeated"
	| "no-open-day"
	| "special-day-outside-span"
	| "special-day-closed"
	| "special-day-repeated"
	| "start-repeated"
	| "replaced-moment-shared";

const SHORTEST_RUN_IN_DAYS = 8;

function lengthOf(span: Span): number {
	return span.lastDay - span.firstDay + 1;
}

function outside(span: Span, day: number): boolean {
	return day < span.firstDay || day > span.lastDay;
}

function statedClosures(span: Span): readonly DayNumber[] {
	return span.closedDays ?? [];
}

function periodRefusal(span: Span, days: number): SpanRefusal | undefined {
	const closed = statedClosures(span);
	if (days < 1) {
		return "last-before-first";
	}
	if (closed.some((day) => outside(span, day))) {
		return "closed-day-outside-span";
	}
	if (new Set(closed).size < closed.length) {
		return "closed-day-repeated";
	}
	return closed.length === days ? "no-open-day" : undefined;
}

function specialRefusal(span: Span): SpanRefusal | undefined {
	const days = span.specialHours.map((each) => each.day);
	if (days.some((day) => outside(span, day))) {
		return "special-day-outside-span";
	}
	if (days.some((day) => statedClosures(span).includes(day))) {
		return "special-day-closed";
	}
	const repeated = new Set(days).size < days.length;
	return repeated ? "special-day-repeated" : undefined;
}

function hoursOn(span: Span, day: number): Hours {
	return span.specialHours.find((each) => each.day === day) ?? span;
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

function spanRefusal(span: Span, days: number): SpanRefusal | undefined {
	const period = periodRefusal(span, days) ?? timeRefusal(span);
	return period ?? specialRefusal(span) ?? startRefusal(span);
}

export interface OpenDay extends DayHoursFields {
	readonly status: Status;
}

function openDaysOf(span: Span): OpenDay[] {
	const closed = statedClosures(span);
	return daysFrom(span.firstDay, lengthOf(span))
		.filter((day) => !closed.includes(day))
		.map((day) => {
			const { start, end, lastEntry } = hoursOn(span, day);
			return { day, start, end, lastEntry, status: span.status };
		});
}

export function openDays(run: Run): OpenDay[] {
	return openDaysOf(run);
}

function sessions(span: Span): Occurrence[] {
	const status = copied(span.status);
	return openDaysOf({ ...span, status }).map((each) => assume(each));
}

function eachOpenDay(span: Span): Result<Schedule, SpanRefusal> {
	const made = sessions(span);
	const shared = made.length > 1 && span.status.kind === "rescheduled";
	return shared ? refuse("replaced-moment-shared") : accept(gather(made));
}

function runOf(span: Span): Run {
	const { firstDay, lastDay, start, end, lastEntry } = span;
	const ascending = (left: number, right: number): number => left - right;
	const closedDays = span.closedDays?.slice().sort(ascending);
	const specialHours = [...span.specialHours].sort(
		(left, right) => left.day - right.day,
	);
	const period = { firstDay, lastDay, closedDays };
	const hours = { start, end, lastEntry, specialHours };
	const status = copied(span.status);
	const kind = "run";
	return assume({ kind, ...period, ...hours, status });
}

export function spanning(span: Span): Result<Schedule, SpanRefusal> {
	const days = lengthOf(span);
	const refusal = spanRefusal(span, days);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	return days < SHORTEST_RUN_IN_DAYS ? eachOpenDay(span) : accept(runOf(span));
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

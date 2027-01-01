import type * as domain from "../../src/index.ts";
import { day } from "../schedule-values.ts";
import { daysOf, openDaysOf } from "./span-model.ts";

type Days = readonly domain.DayNumber[];
type Rule = readonly [
	reason: string,
	broken: (span: domain.Span, days: Days) => boolean,
];

function twice(values: readonly unknown[]): boolean {
	return values.some((each, index) => values.indexOf(each) !== index);
}

function leaves(days: Days, listed: Days = []): boolean {
	return listed.some((each) => !days.includes(each));
}

function shut(span: domain.Span, days: readonly unknown[]): boolean {
	return (span.closedDays ?? []).some((each) => days.includes(each));
}

function specialDays(span: domain.Span): Days {
	return span.specialHours.map((each) => each.day);
}

function starts(span: domain.Span): number[] {
	return openDaysOf(span).flatMap(({ day: on, start }) =>
		start === undefined ? [] : [on * 24 * 60 + start],
	);
}

function named({ firstDay, lastDay }: domain.Period): string {
	return `${firstDay ?? "unstated"} to ${lastDay ?? "unstated"}`;
}

function agrees(stated: number | undefined, current: number): boolean {
	return stated === undefined || stated === current;
}

function moved({ firstDay, lastDay, previous }: domain.Span): boolean {
	const possibleFirstDays = previous.map((each) =>
		each.firstDay === undefined
			? daysOf({ firstDay: day(0), lastDay: each.lastDay ?? lastDay })
			: [each.firstDay],
	);
	return possibleFirstDays.some((days) => !days.includes(firstDay));
}

const RULES: readonly Rule[] = [
	["last-before-first", (_, days) => days.length === 0],
	["single-day", (_, days) => days.length === 1],
	["too-long", (_, days) => days.length > 3_660],
	["closed-day-outside-span", (span, days) => leaves(days, span.closedDays)],
	["closed-day-repeated", ({ closedDays }) => twice(closedDays ?? [])],
	["boundary-day-closed", (span, days) => shut(span, [days[0], days.at(-1)])],
	[
		"end-without-start",
		({ start, end }) => end !== undefined && start === undefined,
	],
	["end-not-after-start", ({ start = -1, end = start + 1 }) => end <= start],
	[
		"last-entry-without-start",
		({ start, lastEntry }) => lastEntry !== undefined && start === undefined,
	],
	[
		"last-entry-not-after-start",
		({ start = -1, lastEntry = start + 1 }) => lastEntry <= start,
	],
	[
		"last-entry-after-end",
		({ end, lastEntry }) =>
			end !== undefined && lastEntry !== undefined && lastEntry > end,
	],
	["special-day-outside-span", (span, days) => leaves(days, specialDays(span))],
	["special-day-closed", (span) => shut(span, specialDays(span))],
	["special-day-repeated", (span) => twice(specialDays(span))],
	["start-repeated", (span) => twice(starts(span))],
	[
		"cancelled-day-outside-span",
		({ cancelledDays }, days) => leaves(days, cancelledDays),
	],
	["cancelled-day-closed", (span) => shut(span, span.cancelledDays)],
	["cancelled-day-repeated", ({ cancelledDays }) => twice(cancelledDays)],
	[
		"every-open-day-cancelled",
		(span) =>
			openDaysOf(span).every((each) => span.cancelledDays.includes(each.day)),
	],
	[
		"previous-unstated",
		({ previous }) => previous.map(named).includes("unstated to unstated"),
	],
	[
		"previous-reversed",
		({ previous }) =>
			previous.some(
				({ firstDay, lastDay }) =>
					firstDay !== undefined &&
					lastDay !== undefined &&
					daysOf({ firstDay, lastDay }).length === 0,
			),
	],
	[
		"previous-repeated",
		({ previous }) => {
			const names = previous.map(named);
			return names.some((each, index) => names[index + 1] === each);
		},
	],
	[
		"previous-unchanged",
		({ previous, firstDay, lastDay }) =>
			previous
				.slice(-1)
				.some(
					(each) =>
						agrees(each.firstDay, firstDay) && agrees(each.lastDay, lastDay),
				),
	],
	[
		"rescheduled-without-move",
		(span) => span.status === "rescheduled" && !moved(span),
	],
	[
		"scheduled-after-move",
		(span) => span.status === "scheduled" && moved(span),
	],
];

export function reasonFor(span: domain.Span): string {
	const days = daysOf(span);
	return RULES.find(([, broken]) => broken(span, days))?.[0] ?? "accepted";
}

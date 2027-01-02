import * as domain from "../../src/index.ts";
import { accepted } from "../schedule-values.ts";
import { openDaysOf, runs } from "./span-model.ts";

function padded(value: number): string {
	return String(value).padStart(4, "0");
}

export function dayLine(entry: domain.DayEntry<domain.Scheduled>): string {
	const { day, rank, end, lastDay, status, event } = entry;
	const untimed = rank === "unstated" ? "untimed" : "whole run";
	const place = typeof rank === "number" ? padded(rank) : untimed;
	return [padded(day), place, event.id, end, lastDay, status].join(" ");
}

export function runLine(entry: domain.RunEntry<domain.Scheduled>): string {
	const { firstDay, lastDay, nextDay, status, event } = entry;
	return [padded(lastDay), event.id, firstDay, nextDay, status].join(" ");
}

export interface ListedDays {
	readonly event: domain.Scheduled;
	readonly days: readonly domain.OpenDay[];
	readonly run: domain.Spanned | undefined;
}

export function listedDays(event: domain.Scheduled): ListedDays {
	const { schedule } = event;
	if (schedule.kind === "dated") {
		return { event, days: schedule.occurrences, run: undefined };
	}
	const run = runs(schedule) ? schedule : undefined;
	return { event, days: openDaysOf(schedule), run };
}

const HELD: readonly string[] = ["scheduled", "rescheduled", "movedOnline"];

export function isHeld({ status }: domain.OpenDay): boolean {
	return HELD.includes(status);
}

export function liesIn({
	first,
	last,
}: domain.DayRange): (held: domain.OpenDay) => boolean {
	return ({ day }) => first <= day && day <= last;
}

function lineOf(event: domain.Scheduled, held: domain.OpenDay): string {
	const { day, start, end, status } = held;
	const rank = start === undefined ? "unstated" : start;
	return dayLine({ day, rank, end, lastDay: undefined, status, event });
}

function lineOver(
	event: domain.Scheduled,
	status: domain.Status,
	days: readonly domain.OpenDay[],
): string[] {
	const lastDay = days.at(-1)?.day;
	return days
		.slice(0, 1)
		.map(({ day }) =>
			dayLine({ day, rank: "run", end: undefined, lastDay, status, event }),
		);
}

export function dailyLines(
	{ event, days, run }: ListedDays,
	range: domain.DayRange,
): string[] {
	if (run === undefined) {
		return days.filter(liesIn(range)).map((each) => lineOf(event, each));
	}
	const held = days.filter(isHeld);
	const named = held.length > 0 ? held : days;
	const opens = named.slice(0, 1).some(liesIn(range));
	return opens ? lineOver(event, run.status, named) : [];
}

export function runningLines(
	{ event, days, run }: ListedDays,
	range: domain.DayRange,
): string[] {
	const held = run === undefined ? [] : days.filter(isHeld);
	const last = held.at(-1);
	const next = held.find(liesIn(range));
	return held
		.slice(0, 1)
		.filter(({ day }) => day < range.first)
		.flatMap(({ day: firstDay, status }) =>
			last === undefined || next === undefined
				? []
				: { firstDay, lastDay: last.day, nextDay: next.day, status, event },
		)
		.map(runLine);
}

function endingOf(
	{ schedule }: domain.Scheduled,
	held: domain.OpenDay,
): domain.Schedule {
	return schedule.kind === "spanned"
		? schedule
		: accepted(
				domain.dated(schedule.occurrences.filter((each) => each === held)),
			);
}

export function changedLines(
	{ event, days, run }: ListedDays,
	range: domain.DayRange,
): string[] {
	const waits = (held: domain.OpenDay, status: domain.Status): boolean =>
		status === "postponed" &&
		held.day < range.first &&
		!domain.hasEnded(endingOf(event, held), range.first);
	if (run !== undefined && !days.some(isHeld)) {
		const isAwaited = days.slice(0, 1).some((each) => waits(each, run.status));
		const isShown = days.some(liesIn(range)) || isAwaited;
		return isShown ? lineOver(event, run.status, days) : [];
	}
	return days
		.filter((each) => !isHeld(each))
		.filter((each) => liesIn(range)(each) || waits(each, each.status))
		.map((each) => lineOf(event, each));
}

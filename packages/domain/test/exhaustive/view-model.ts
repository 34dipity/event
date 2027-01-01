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
	const { firstDay, lastDay, event } = entry;
	return [padded(lastDay), event.id, firstDay].join(" ");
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

function wholeLine(
	event: domain.Scheduled,
	{ lastDay, status }: domain.Spanned,
	{ day }: domain.OpenDay,
): string {
	return dayLine({ day, rank: "run", end: undefined, lastDay, status, event });
}

export function dailyLines(
	{ event, days, run }: ListedDays,
	range: domain.DayRange,
): string[] {
	if (run === undefined) {
		return days.filter(liesIn(range)).map((each) => lineOf(event, each));
	}
	const opening = days.find(isHeld) ?? days[0];
	return days
		.filter((each) => each === opening)
		.filter(liesIn(range))
		.map((each) => wholeLine(event, run, each));
}

export function runningLines(
	{ event, days, run }: ListedDays,
	range: domain.DayRange,
): string[] {
	const held = run === undefined ? [] : days.filter(isHeld);
	const last = days.at(-1);
	return held
		.slice(0, 1)
		.filter(({ day }) => day < range.first && held.some(liesIn(range)))
		.map(({ day }) =>
			runLine({ firstDay: day, lastDay: last?.day ?? day, event }),
		);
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
		return days
			.slice(0, 1)
			.filter((each) => days.some(liesIn(range)) || waits(each, run.status))
			.map((each) => wholeLine(event, run, each));
	}
	return days
		.filter((each) => !isHeld(each))
		.filter((each) => liesIn(range)(each) || waits(each, each.status))
		.map((each) => lineOf(event, each));
}

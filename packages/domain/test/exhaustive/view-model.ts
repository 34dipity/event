import * as domain from "../../src/index.ts";
import { accepted, known } from "../schedule-values.ts";
import { daysOf, openDaysOf, runs } from "./span-model.ts";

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

const HELD: readonly string[] = ["scheduled", "rescheduled", "movedOnline"];

export function isHeld({ status }: domain.OpenDay): boolean {
	return HELD.includes(status);
}

const LETTERS = new Map([
	["", "."],
	["cancelled", "c"],
	["postponed", "p"],
]);

function letterOf(shows: readonly domain.OpenDay[]): string {
	const statuses = new Set(shows.map(({ status }) => status));
	return LETTERS.get([...statuses].join(" ")) ?? "o";
}

const WHOLE_DAYS = /c(?:[.c]*c)?|p(?:[.p]*p)?/g;

export function stretchesOf(
	days: readonly domain.OpenDay[],
): domain.OpenDay[][] {
	const calendar = days.slice(0, 1).flatMap(({ day: firstDay }) => {
		const { day: lastDay } = known(days.at(-1));
		return daysOf({ firstDay, lastDay }).map((on) =>
			days.filter(({ day }) => day === on),
		);
	});
	const letters = calendar.map(letterOf).join("");
	const whole = [...letters.matchAll(WHOLE_DAYS)].map(({ 0: found, index }) =>
		calendar.slice(index, index + found.length).flat(),
	);
	const shared = calendar.filter((shows) => letterOf(shows) === "o").flat();
	const alone = shared.filter((held) => !isHeld(held)).map((held) => [held]);
	return [...whole, ...alone];
}

export interface ListedDays {
	readonly event: domain.Scheduled;
	readonly days: readonly domain.OpenDay[];
	readonly run: domain.Spanned | undefined;
	readonly stretches: readonly (readonly domain.OpenDay[])[];
}

export function listedDays(event: domain.Scheduled): ListedDays {
	const { schedule } = event;
	const isList = schedule.kind === "dated";
	const days = isList ? schedule.occurrences : openDaysOf(schedule);
	const run = !isList && runs(schedule) ? schedule : undefined;
	return { event, days, run, stretches: stretchesOf(days) };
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
): string {
	const { day } = known(days[0]);
	const { day: lastDay } = known(days.at(-1));
	return dayLine({ day, rank: "run", end: undefined, lastDay, status, event });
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
	return opens ? [lineOver(event, run.status, named)] : [];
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
	{ event, days, run, stretches }: ListedDays,
	range: domain.DayRange,
): string[] {
	const waits = (held: domain.OpenDay, status = held.status): boolean =>
		status === "postponed" &&
		held.day < range.first &&
		!domain.hasEnded(endingOf(event, held), range.first);
	if (run !== undefined && !days.some(isHeld)) {
		const isAwaited = days.slice(0, 1).some((each) => waits(each, run.status));
		const isShown = days.some(liesIn(range)) || isAwaited;
		return isShown ? [lineOver(event, run.status, days)] : [];
	}
	const isBefore = ({ day, status }: domain.OpenDay): boolean =>
		status === "postponed" && day < range.first;
	const left = days.filter((each) => !isBefore(each) || waits(each));
	const whole = left.length < days.length ? stretchesOf(left) : stretches;
	return whole.flatMap((stretch) => {
		const seen = stretch.filter(
			(each) => liesIn(range)(each) || isBefore(each),
		);
		const isJoined = new Set(stretch.map(({ day }) => day)).size > 1;
		return isJoined
			? seen.slice(0, 1).map(({ status }) => lineOver(event, status, stretch))
			: seen.map((each) => lineOf(event, each));
	});
}

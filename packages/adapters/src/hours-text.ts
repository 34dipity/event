import type { Hours, MinuteOfDay } from "@event/domain";

export function timeText(time: MinuteOfDay): string {
	const minutes = `${time % 60}`.padStart(2, "0");
	return `${Math.floor(time / 60)}:${minutes}`;
}

function textOf(time: MinuteOfDay | undefined): string {
	return time === undefined ? "" : timeText(time);
}

export function lastEntryText({ lastEntry }: Hours): string {
	return lastEntry === undefined ? "" : `（最終入場 ${timeText(lastEntry)}）`;
}

export function hoursText(hours: Hours): string {
	const { start, end } = hours;
	const isStated = start !== undefined || end !== undefined;
	const times = isStated
		? `${textOf(start)}〜${textOf(end)}`
		: "時刻の記載なし";
	return `${times}${lastEntryText(hours)}`;
}

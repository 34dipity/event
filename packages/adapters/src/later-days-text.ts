import type { Dated, DayNumber, Status } from "@event/domain";

const TAKES_PLACE: Readonly<Record<Status, boolean>> = {
	scheduled: true,
	cancelled: false,
	postponed: false,
	rescheduled: true,
	movedOnline: true,
};

export function laterDaysText(
	{ occurrences }: Dated,
	shown: DayNumber,
): string | undefined {
	const later = occurrences.filter(
		({ day, status }) => day > shown && TAKES_PLACE[status],
	);
	const { size } = new Set(later.map(({ day }) => day));
	return size === 0 ? undefined : `ほか${size}日`;
}

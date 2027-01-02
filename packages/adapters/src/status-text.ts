import type { Status } from "@event/domain";

const TEXTS: Readonly<Record<Status, string | undefined>> = {
	scheduled: undefined,
	cancelled: "中止",
	postponed: "延期",
	rescheduled: "日程変更",
	movedOnline: "オンラインに変更",
};

export function statusText(status: Status): string | undefined {
	return TEXTS[status];
}

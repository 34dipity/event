import type { Attendance } from "@event/domain";

type Mode = Attendance["mode"];

const TEXTS: Readonly<Record<Mode, string>> = {
	onsite: "会場開催",
	online: "オンライン開催",
	mixed: "会場とオンラインで開催",
};

export function modeText(mode: Mode): string {
	return TEXTS[mode];
}

import type { EventRecord } from "@event/domain";
import {
	childrensFair,
	craftMarket,
	craftTradeFair,
	darumaMarket,
	harborFireworks,
	webStandardsConference,
	winterBookFair,
} from "./single-days.ts";

export function sampleEvents(): readonly EventRecord[] {
	return [
		darumaMarket(),
		craftMarket(),
		harborFireworks(),
		winterBookFair(),
		childrensFair(),
		webStandardsConference(),
		craftTradeFair(),
	];
}

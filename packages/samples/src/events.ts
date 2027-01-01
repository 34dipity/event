import type { EventRecord } from "@event/domain";
import {
	glassForestExhibition,
	moonlightCafe,
	nightDeskShop,
} from "./periods.ts";
import { lighthouseReadings } from "./repeated-days.ts";
import {
	childrensFair,
	craftMarket,
	craftTradeFair,
	darumaMarket,
	harborFireworks,
	starPhotographyCourse,
	webStandardsConference,
	winterBookFair,
} from "./single-days.ts";

export function sampleEvents(): readonly EventRecord[] {
	return [
		glassForestExhibition(),
		moonlightCafe(),
		darumaMarket(),
		craftMarket(),
		harborFireworks(),
		winterBookFair(),
		childrensFair(),
		webStandardsConference(),
		craftTradeFair(),
		starPhotographyCourse(),
		nightDeskShop(),
		lighthouseReadings(),
	];
}

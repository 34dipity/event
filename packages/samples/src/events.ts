import type { EventRecord } from "@event/domain";
import { glassForestExhibition, moonlightCafe } from "./periods.ts";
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
	];
}

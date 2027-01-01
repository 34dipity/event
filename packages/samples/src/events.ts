import type { EventRecord } from "@event/domain";
import {
	childrensFair,
	craftMarket,
	darumaMarket,
	harborFireworks,
	winterBookFair,
} from "./single-days.ts";

export function sampleEvents(): readonly EventRecord[] {
	return [
		darumaMarket(),
		craftMarket(),
		harborFireworks(),
		winterBookFair(),
		childrensFair(),
	];
}

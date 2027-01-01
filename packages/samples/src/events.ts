import type { EventRecord } from "@event/domain";
import { craftMarket, darumaMarket, harborFireworks } from "./single-days.ts";

export function sampleEvents(): readonly EventRecord[] {
	return [darumaMarket(), craftMarket(), harborFireworks()];
}

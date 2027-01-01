import { type DayNumber, dayInJapan } from "@event/domain";
import type { Clock } from "./clock.ts";

export function today(clock: Clock): DayNumber {
	return dayInJapan(clock.now());
}

import {
	type DayNumber,
	dayOf,
	type MinuteOfDay,
	minuteOfDay,
} from "@event/domain";
import { known } from "./checked.ts";

export function on(month: number, day: number): DayNumber {
	return known(dayOf({ year: 2027, month, day }));
}

export function at(hour: number, minute = 0): MinuteOfDay {
	return known(minuteOfDay(hour, minute));
}

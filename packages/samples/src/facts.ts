import {
	type Attendance,
	area,
	type Booking,
	type BookingFields,
	booking,
	type Categories,
	type Category,
	categories,
	charge,
	type DayNumber,
	dayOf,
	type Line,
	line,
	type MinuteOfDay,
	minuteOfDay,
	type Price,
	price,
	type Venue,
	venue,
	yen,
} from "@event/domain";
import { accepted, known } from "./checked.ts";

export function text(words: string): Line {
	return accepted(line(words));
}

export function on(month: number, day: number): DayNumber {
	return known(dayOf({ year: 2027, month, day }));
}

export function at(hour: number, minute = 0): MinuteOfDay {
	return known(minuteOfDay(hour, minute));
}

export function kinds(...list: readonly Category[]): Categories {
	return accepted(categories(list));
}

function venueIn(code: string, name: string): Venue {
	const unstated = { space: undefined, address: undefined, aliases: [] };
	const fields = { name: text(name), area: known(area(code)), ...unstated };
	return accepted(venue(fields));
}

export function onsite(code: string, name: string): Attendance {
	return { mode: "onsite", venue: venueIn(code, name) };
}

export function mixed(code: string, name: string): Attendance {
	return { mode: "mixed", venue: venueIn(code, name) };
}

export function free(): Price {
	return accepted(price({ kind: "free" }));
}

export function charged(
	kind: "paid" | "conditional" | "order",
	...amounts: readonly (readonly [label: string, amount: number])[]
): Price {
	const charges = amounts.map(([label, amount]) => {
		const fields = { label: text(label), amount: known(yen(amount)) };
		return known(charge({ ...fields, advance: undefined }));
	});
	return accepted(price({ kind, charges }));
}

export function booked(fields: BookingFields): Booking {
	return accepted(booking(fields));
}

import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Line } from "./text.ts";

export type BookingDays =
	| { readonly kind: "every" | "unnamed" }
	| { readonly kind: "listed"; readonly listed: readonly DayNumber[] };

export type BookingFields =
	| {
			readonly rule: "required";
			readonly days: BookingDays;
			readonly note: Line | undefined;
	  }
	| {
			readonly rule: "offered" | "optional" | "notNeeded";
			readonly note: Line | undefined;
	  };

export type Booking = Brand<BookingFields, "Booking">;

export type BookingRefusal = "no-listed-day" | "listed-day-repeated";

function checkedDays(days: BookingDays): Result<BookingDays, BookingRefusal> {
	if (days.kind !== "listed") {
		return accept({ kind: days.kind });
	}
	const listed = [...days.listed].sort((left, right) => left - right);
	if (listed.length === 0) {
		return refuse("no-listed-day");
	}
	return new Set(listed).size < listed.length
		? refuse("listed-day-repeated")
		: accept({ kind: days.kind, listed });
}

export function booking(
	fields: BookingFields,
): Result<Booking, BookingRefusal> {
	const { rule, note } = fields;
	if (rule !== "required") {
		return accept(assume<BookingFields, "Booking">({ rule, note }));
	}
	const days = checkedDays(fields.days);
	return days.ok
		? accept(assume<BookingFields, "Booking">({ rule, days: days.value, note }))
		: days;
}

export type BookingMarker = "required" | "requiredOnSomeDays" | "offered";

function requiredMarker(
	days: BookingDays,
	today: DayNumber,
): BookingMarker | undefined {
	if (days.kind === "every") {
		return "required";
	}
	const ahead =
		days.kind !== "listed" || days.listed.some((day) => day >= today);
	return ahead ? "requiredOnSomeDays" : undefined;
}

export function bookingMarker(
	held: Booking | undefined,
	today: DayNumber,
): BookingMarker | undefined {
	if (held?.rule === "required") {
		return requiredMarker(held.days, today);
	}
	return held?.rule === "offered" ? "offered" : undefined;
}

import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Line } from "./text.ts";

export type BookingDays =
	| { readonly kind: "every" | "unnamed" }
	| { readonly kind: "listed"; readonly listed: readonly DayNumber[] };

export type BookingFields =
	| {
			readonly rule: "required" | "offered";
			readonly days: BookingDays;
			readonly note: Line | undefined;
	  }
	| {
			readonly rule: "optional" | "notNeeded";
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
	if (rule !== "required" && rule !== "offered") {
		return accept(assume<BookingFields, "Booking">({ rule, note }));
	}
	const days = checkedDays(fields.days);
	return days.ok
		? accept(assume<BookingFields, "Booking">({ rule, days: days.value, note }))
		: days;
}

export function withoutNote(held: Booking): Booking {
	const note = undefined;
	const fields: BookingFields =
		"days" in held
			? { rule: held.rule, days: held.days, note }
			: { rule: held.rule, note };
	return assume<BookingFields, "Booking">(fields);
}

export type BookingMarker = "required" | "requiredOnSomeDays" | "offered";

function isAhead(days: BookingDays, today: DayNumber): boolean {
	return days.kind !== "listed" || days.listed.some((day) => day >= today);
}

export function bookingMarker(
	held: Booking | undefined,
	today: DayNumber,
): BookingMarker | undefined {
	if (held === undefined || !("days" in held) || !isAhead(held.days, today)) {
		return undefined;
	}
	if (held.rule === "offered") {
		return "offered";
	}
	return held.days.kind === "every" ? "required" : "requiredOnSomeDays";
}

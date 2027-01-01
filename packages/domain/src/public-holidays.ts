import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { DayRange } from "./schedule.ts";

interface PublicHolidaysFields extends DayRange {
	readonly days: readonly DayNumber[];
}

export type PublicHolidays = Brand<PublicHolidaysFields, "PublicHolidays">;

export type PublicHolidaysRefusal =
	"last-before-first" | "holiday-outside-period" | "holiday-repeated";

function holidaysRefusal(
	fields: PublicHolidaysFields,
): PublicHolidaysRefusal | undefined {
	const { first, last, days } = fields;
	if (last < first) {
		return "last-before-first";
	}
	if (days.some((day) => day < first || day > last)) {
		return "holiday-outside-period";
	}
	return new Set(days).size < days.length ? "holiday-repeated" : undefined;
}

export function publicHolidays(
	fields: PublicHolidaysFields,
): Result<PublicHolidays, PublicHolidaysRefusal> {
	const refusal = holidaysRefusal(fields);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const { first, last } = fields;
	const days = [...fields.days].sort((left, right) => left - right);
	const made: PublicHolidays = assume({ first, last, days });
	return accept(made);
}

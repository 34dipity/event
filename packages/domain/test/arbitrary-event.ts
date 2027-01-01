import {
	type Arbitrary,
	type ArrayConstraints,
	array,
	constantFrom,
	integer,
	option,
	tuple,
} from "fast-check";
import * as domain from "../src/index.ts";
import { chargeOf } from "./checked-values.ts";
import { bookingOn, fullEvent, venueIn } from "./event-values.ts";
import {
	accepted,
	at,
	basic,
	day,
	held,
	hours,
	key,
	moment,
	period,
	STATUSES,
	span,
	spanned,
} from "./schedule-values.ts";

const DAY_KINDS = ["open", "closed", "cancelled", "timed", "booked"] as const;

type DayKind = (typeof DAY_KINDS)[number];
type Days = readonly DayKind[];

function on(days: Days, ...wanted: DayKind[]): number[] {
	return days.flatMap((kind, index) =>
		wanted.includes(kind) ? [11 + index] : [],
	);
}

function listOf(status: domain.Status, days: Days): domain.Schedule {
	const previous = status === "rescheduled" ? [moment(3)] : [];
	const first = { ...basic, key: key("first"), ...moment(10, 18), previous };
	const made = accepted(domain.occurrence({ ...first, status }));
	const untimed = on(days, "open", "booked").map((each) => held(each));
	const timed = on(days, "timed").map((each) => held(each, at(25, 30)));
	return accepted(domain.dated([...timed, ...untimed, made]));
}

function spanOf(status: domain.Status, days: Days): domain.Schedule {
	const last = 11 + days.length;
	const closed = on(days, "closed").map(day);
	const first = status === "scheduled" ? undefined : 3;
	return spanned({
		...span(10, last),
		closedDays: closed.length === 0 ? undefined : closed,
		cancelledDays: on(days, "cancelled").map(day),
		specialHours: on(days, "timed").map((each) => hours(each, 12, 20)),
		status,
		previous: [period(first, last - 1)],
	});
}

function eventsOf(
	scheduleOf: typeof listOf,
	lengths: ArrayConstraints,
	attendance: domain.Attendance,
): Arbitrary<domain.EventFields> {
	const possible = STATUSES.filter(
		(each) => attendance.mode !== "onsite" || each !== "movedOnline",
	);
	return tuple(
		constantFrom(...possible),
		array(constantFrom(...DAY_KINDS), lengths),
		option(constantFrom("required", "offered"), { nil: undefined }),
		integer({ min: 5, max: 15 }),
	).map(([status, days, rule, lastDay]) => {
		const advance = chargeOf("前売", 1200, { lastDay: day(lastDay) });
		const charges = [advance, chargeOf("当日", 1500)];
		return {
			...fullEvent(),
			schedule: scheduleOf(status, days),
			attendance,
			price: accepted(domain.price({ kind: "paid", charges })),
			booking: rule && bookingOn(rule, [10, ...on(days, "booked")]),
		};
	});
}

export function eventsOfEveryKind(): Arbitrary<domain.EventFields[]> {
	const venue = venueIn("45201");
	const attendances: domain.Attendance[] = [
		{ mode: "onsite", venue },
		{ mode: "mixed", venue },
		{ mode: "online" },
	];
	return tuple(
		...attendances.flatMap((attendance) => [
			eventsOf(listOf, {}, attendance),
			eventsOf(spanOf, { maxLength: 5 }, attendance),
			eventsOf(spanOf, { minLength: 6 }, attendance),
		]),
	);
}

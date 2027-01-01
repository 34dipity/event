import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { lineOf } from "../checked-values.ts";
import {
	bookingOn,
	fullEvent,
	plainEvent,
	readingOf,
	venueIn,
} from "../event-values.ts";
import { reasonOf, span, spanned } from "../schedule-values.ts";
import { countsOf } from "./enumeration.ts";

type Part = readonly [
	facts: Partial<domain.EventFields>,
	...faults: domain.EventRefusal[],
];

const COUNTS = {
	"alias-repeated": 648,
	"alias-equals-name": 324,
	"reading-repeated": 216,
	"organizer-repeated": 144,
	"booking-day-outside-schedule": 96,
	"moved-online-without-online-mode": 64,
	"licensed-text-without-licence": 32,
	accepted: 96,
};

function nameParts(): Part[][] {
	const { name } = plainEvent();
	const other = lineOf("ほしいち");
	const reading = readingOf("ほしのいち");
	return [
		[
			[{ aliases: [] }],
			[{ aliases: [other] }],
			[{ aliases: [other, other] }, "alias-repeated"],
			[{ aliases: [name] }, "alias-equals-name"],
			[{ aliases: [name, name] }, "alias-repeated", "alias-equals-name"],
		],
		[
			[{ readings: [] }],
			[{ readings: [reading] }],
			[{ readings: [reading, reading] }, "reading-repeated"],
		],
		[
			[{ organizers: [] }],
			[{ organizers: [other] }],
			[{ organizers: [other, other] }, "organizer-repeated"],
		],
	];
}

function factParts(): Part[][] {
	const { description, sources } = fullEvent();
	const written = { origin: "written", text: lineOf("星の市") } as const;
	const onsite = { mode: "onsite", venue: venueIn("45") } as const;
	const online = { mode: "online" } as const;
	const moved = spanned({ ...span(10, 12), status: "movedOnline" });
	return [
		[
			[{ booking: undefined }],
			[{ booking: bookingOn("required", [10, 12]) }],
			[{ booking: bookingOn("offered", [13]) }, "booking-day-outside-schedule"],
		],
		[
			[{ schedule: spanned(span(10, 12)), attendance: onsite }],
			[{ schedule: moved, attendance: online }],
			[
				{ schedule: moved, attendance: onsite },
				"moved-online-without-online-mode",
			],
		],
		[
			[{ description: undefined }],
			[{ description: written }],
			[{ description, sources }],
			[{ description }, "licensed-text-without-licence"],
		],
	];
}

function joined(starts: readonly Part[], ends: readonly Part[]): Part[] {
	return starts.flatMap(([start, ...before]) =>
		ends.map(([end, ...after]): Part => {
			return [{ ...start, ...end }, ...before, ...after];
		}),
	);
}

test("eventRecord names the first of every combination of faults", () => {
	ok("eventRecord" in domain);
	const parts = [...nameParts(), ...factParts()];
	const combined = parts.reduce<Part[]>(joined, [[{}]]);
	const pairs = combined.flatMap(([, ...faults]) =>
		faults.flatMap((one) => faults.map((other) => `${one} ${other}`)),
	);
	strictEqual(new Set(pairs).size, 7 * 7);
	const judged = ([facts, ...faults]: Part): string => {
		const made = domain.eventRecord({ ...plainEvent(), ...facts });
		const possible: string[] = [...faults, "accepted"];
		const first = Object.keys(COUNTS).find((each) => possible.includes(each));
		strictEqual(reasonOf(made), first);
		return reasonOf(made);
	};
	deepStrictEqual(countsOf(combined, judged), COUNTS);
});

import { ok } from "node:assert/strict";
import * as domain from "../src/index.ts";

export function addressOf(text: string): domain.WebAddress {
	const made = domain.webAddress(text);
	ok(made.ok);
	return made.value;
}

export function areaOf(text: string): domain.Area {
	const made = domain.area(text);
	ok(made !== undefined);
	return made;
}

export function chargeOf(
	label: string | undefined,
	amount: number | undefined,
	advance?: domain.AdvanceSale,
): domain.Charge {
	const made = domain.charge({
		label: label === undefined ? undefined : lineOf(label),
		amount: amount === undefined ? undefined : yenOf(amount),
		advance,
	});
	ok(made !== undefined);
	return made;
}

export function dayFrom(value: number): domain.DayNumber {
	const made = domain.dayNumber(value);
	ok(made !== undefined);
	return made;
}

export function lineOf(text: string): domain.Line {
	const made = domain.line(text);
	ok(made.ok);
	return made.value;
}

export function namedAreaOf(area: string, name: string): domain.NamedArea {
	return { area: areaOf(area), name: lineOf(name) };
}

export function sourceOf(idText: string, key: string): domain.Source {
	const id = domain.sourceId(idText);
	ok(id !== undefined);
	return {
		id,
		key: lineOf(key),
		address: addressOf("https://data.example/events.csv"),
		basis: { kind: "facts" },
		attribution: lineOf("星見台市 催しの一覧"),
		processed: true,
		checkedAt: undefined,
	};
}

export function yenOf(value: number): domain.Yen {
	const made = domain.yen(value);
	ok(made !== undefined);
	return made;
}

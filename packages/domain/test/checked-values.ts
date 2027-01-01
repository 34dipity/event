import { ok } from "node:assert/strict";
import * as domain from "../src/index.ts";

export function areaOf(text: string): domain.Area {
	const made = domain.area(text);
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

export function yenOf(value: number): domain.Yen {
	const made = domain.yen(value);
	ok(made !== undefined);
	return made;
}

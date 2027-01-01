import { ok } from "node:assert/strict";
import * as domain from "../src/index.ts";

export function areaOf(text: string): domain.Area {
	const made = domain.area(text);
	ok(made !== undefined);
	return made;
}

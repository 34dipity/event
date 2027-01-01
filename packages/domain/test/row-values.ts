import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { areaTableOf, plainEvent, recordOf } from "./event-values.ts";
import { accepted } from "./schedule-values.ts";

export function rowWith(facts: Partial<domain.EventFields>): domain.Row {
	const name = lineOf("ソラまつり");
	const record = recordOf({ ...plainEvent(), name, ...facts });
	return accepted(domain.rowOf(record, areaTableOf()));
}

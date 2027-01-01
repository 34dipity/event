import { assume, type Brand } from "./brand.ts";
import type { Categories } from "./category.ts";
import type { EventId } from "./identifier.ts";
import { names } from "./names.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Schedule } from "./schedule.ts";
import type { Sources } from "./source.ts";
import type { Line } from "./text.ts";
import type { WebAddress } from "./web-address.ts";

export interface EventFields {
	readonly id: EventId;
	readonly name: Line;
	readonly aliases: readonly Line[];
	readonly categories: Categories;
	readonly schedule: Schedule;
	readonly officialPage: WebAddress;
	readonly sources: Sources;
}

export type EventRecord = Brand<EventFields, "EventRecord">;

export type EventRefusal = "alias-repeated" | "alias-equals-name";

function nameRefusal(fields: EventFields): EventRefusal | undefined {
	const { name, aliases } = fields;
	if (names(aliases) === undefined) {
		return "alias-repeated";
	}
	return aliases.includes(name) ? "alias-equals-name" : undefined;
}

function kept(fields: EventFields): EventRecord {
	const { id, name, categories, schedule, officialPage, sources } = fields;
	return assume({
		id,
		name,
		aliases: [...fields.aliases],
		categories,
		schedule,
		officialPage,
		sources,
	});
}

export function eventRecord(
	fields: EventFields,
): Result<EventRecord, EventRefusal> {
	const refusal = nameRefusal(fields);
	return refusal === undefined ? accept(kept(fields)) : refuse(refusal);
}

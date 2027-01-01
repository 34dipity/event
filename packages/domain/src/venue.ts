import type { Area } from "./area.ts";
import { assume, type Brand } from "./brand.ts";
import { names } from "./names.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Line } from "./text.ts";

export interface VenueFields {
	readonly name: Line;
	readonly space: Line | undefined;
	readonly address: Line | undefined;
	readonly area: Area;
	readonly aliases: readonly Line[];
}

export type Venue = Brand<VenueFields, "Venue">;

export type VenueRefusal = "alias-repeated" | "alias-equals-name";

export function venue(fields: VenueFields): Result<Venue, VenueRefusal> {
	const { name, space, address, area } = fields;
	const aliases = names(fields.aliases);
	if (aliases === undefined) {
		return refuse("alias-repeated");
	}
	if (aliases.includes(name)) {
		return refuse("alias-equals-name");
	}
	const made: Venue = assume({ name, space, address, area, aliases });
	return accept(made);
}

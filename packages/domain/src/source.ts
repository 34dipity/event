import { assume, type Brand } from "./brand.ts";
import type { Instant } from "./calendar.ts";
import type { SourceId } from "./identifier.ts";
import type { Licence } from "./licence.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Line } from "./text.ts";
import type { WebAddress } from "./web-address.ts";

export type DisplayBasis = Licence | { readonly kind: "facts" };

export interface Source {
	readonly id: SourceId;
	readonly key: Line;
	readonly address: WebAddress;
	readonly basis: DisplayBasis;
	readonly attribution: Line;
	readonly processed: boolean;
	readonly checkedAt: Instant | undefined;
}

export type Sources = Brand<readonly [Source, ...Source[]], "Sources">;

export type SourcesRefusal = "no-source" | "source-repeated";

function copiedBasis(basis: DisplayBasis): DisplayBasis {
	return basis.kind === "facts"
		? { kind: basis.kind }
		: { kind: basis.kind, name: basis.name, terms: basis.terms };
}

function copied(source: Source): Source {
	const { id, key, address, attribution, processed, checkedAt } = source;
	const basis = copiedBasis(source.basis);
	return { id, key, address, basis, attribution, processed, checkedAt };
}

export function sources(
	list: readonly Source[],
): Result<Sources, SourcesRefusal> {
	const [first, ...others] = list.map(copied);
	if (first === undefined) {
		return refuse("no-source");
	}
	const pairs = new Set(list.map(({ id, key }) => `${id}/${key}`));
	if (pairs.size < list.length) {
		return refuse("source-repeated");
	}
	const made: Sources = assume([first, ...others]);
	return accept(made);
}

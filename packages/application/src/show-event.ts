import type { Result } from "@event/domain";
import type { Catalog, CatalogFailure, PublishedEvent } from "./catalog.ts";
import { fromEdition } from "./from-edition.ts";

export function showEvent(
	catalog: Catalog,
): Promise<Result<PublishedEvent, CatalogFailure>> {
	return fromEdition(catalog, async () => ({
		ok: true,
		value: { kind: "unknown" },
	}));
}

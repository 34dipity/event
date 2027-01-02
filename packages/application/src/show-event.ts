import type { EventId, Result } from "@event/domain";
import type { Catalog, CatalogFailure, PublishedEvent } from "./catalog.ts";
import { fromEdition } from "./from-edition.ts";

export function showEvent(
	catalog: Catalog,
	event: EventId,
): Promise<Result<PublishedEvent, CatalogFailure>> {
	return fromEdition(catalog, (edition) => edition.event(event));
}

import type { Result } from "@event/domain";
import type { Catalog, CatalogFailure, Edition } from "./catalog.ts";

type Use<Value> = (edition: Edition) => Promise<Result<Value, CatalogFailure>>;

async function attempt<Value>(
	catalog: Catalog,
	wanted: "kept" | "newest",
	use: Use<Value>,
): Promise<Result<Value, CatalogFailure>> {
	const edition = await catalog.edition(wanted);
	return edition.ok ? use(edition.value) : edition;
}

export async function fromEdition<Value>(
	catalog: Catalog,
	use: Use<Value>,
): Promise<Result<Value, CatalogFailure>> {
	const first = await attempt(catalog, "kept", use);
	const isOutdated = !first.ok && first.reason.kind === "file-missing";
	return isOutdated ? attempt(catalog, "newest", use) : first;
}

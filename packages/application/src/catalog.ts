import type {
	DayNumber,
	EventRecord,
	Instant,
	NamedArea,
	Result,
	Row,
} from "@event/domain";

export interface EventDocument {
	readonly record: EventRecord;
	readonly areas: readonly NamedArea[];
}

export interface CatalogFailure {
	readonly kind:
		| "unreachable"
		| "file-missing"
		| "file-damaged"
		| "format-unknown";
	readonly file: string;
	readonly cause: unknown;
}

export interface Edition {
	readonly publishedAt: Instant;
	readonly months: readonly DayNumber[];
	readonly areas: readonly NamedArea[];
	rows(month: DayNumber): Promise<Result<readonly Row[], CatalogFailure>>;
}

export interface Catalog {
	edition(wanted: "kept" | "newest"): Promise<Result<Edition, CatalogFailure>>;
}

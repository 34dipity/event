import type { Instant } from "@event/domain";

export interface Clock {
	readonly now: () => Instant;
}

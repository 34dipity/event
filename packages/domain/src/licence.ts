import type { Line } from "./text.ts";
import type { WebAddress } from "./web-address.ts";

export interface Licence {
	readonly kind: "licence";
	readonly name: Line;
	readonly terms: WebAddress;
}

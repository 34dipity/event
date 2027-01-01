import type { Venue } from "./venue.ts";

export type Attendance =
	| { readonly mode: "onsite" | "mixed"; readonly venue: Venue }
	| { readonly mode: "online" };

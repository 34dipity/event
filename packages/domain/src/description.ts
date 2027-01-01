import type { Line } from "./text.ts";

export interface Description {
	readonly origin: "written" | "licensed";
	readonly text: Line;
}

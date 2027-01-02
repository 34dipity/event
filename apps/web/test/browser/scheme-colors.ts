import { dark, light } from "../../src/ui/tokens.ts";

export type ColorScheme = "light" | "dark";

const SCHEMES: Record<ColorScheme, Record<string, string>> = { light, dark };

/** Names each color of a scheme under the text that a browser computes for it. */
export function schemeColors(scheme: ColorScheme): Map<string, string> {
	const colors = Object.entries(SCHEMES[scheme])
		.filter(([name]) => name.startsWith("--color-"))
		.map(([name, hex]) => {
			const parts = hex.match(/[\da-f]{2}/g) ?? [];
			const channels = parts.map((part) => Number.parseInt(part, 16));
			return [`rgb(${channels.join(", ")})`, name.slice(8)] as const;
		});
	return new Map(colors.toReversed());
}

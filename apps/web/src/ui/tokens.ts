import darkTokens from "../../../../design/tokens/dark.tokens.json" with {
	type: "json",
};
import lightTokens from "../../../../design/tokens/light.tokens.json" with {
	type: "json",
};
import sizeTokens from "../../../../design/tokens/size.tokens.json" with {
	type: "json",
};
import textTokens from "../../../../design/tokens/text.tokens.json" with {
	type: "json",
};
import { customProperties } from "./custom-properties.ts";

const tokens = { ...lightTokens, ...sizeTokens, ...textTokens };

type TokenName<Group> = {
	[Name in keyof Group & string]: Name extends `$${string}`
		? never
		: Group[Name] extends { readonly $value: unknown }
			? Name
			: `${Name}-${TokenName<Group[Name]>}`;
}[keyof Group & string];

/** Every token of the design, with the colors of the light scheme. */
export const light = customProperties(tokens);

/** The colors that the dark scheme replaces. */
export const dark = customProperties(darkTokens);

/** Reads a token of the design in a style. */
export function token(name: TokenName<typeof tokens>): string {
	return `var(--${name})`;
}

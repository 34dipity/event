import { style } from "@vanilla-extract/css";
import { button, buttonBorder } from "./control.css.ts";
import { token } from "./tokens.ts";

export const primaryButton = style([
	button,
	{
		borderColor: token("color-accent"),
		borderRadius: token("radius-none"),
		backgroundColor: token("color-accent"),
		color: token("color-on-accent"),
		font: "inherit",
		textAlign: "start",
		":active": { borderColor: token("color-ink") },
		"@media": {
			"(hover: hover)": {
				selectors: {
					"&:hover:not(:active)": {
						vars: { [buttonBorder]: token("border-thick") },
						borderColor: token("color-ink"),
					},
				},
			},
		},
		"@container": { "(inline-size < 45rem)": { inlineSize: "100%" } },
	},
]);

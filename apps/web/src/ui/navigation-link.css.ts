import { style } from "@vanilla-extract/css";
import { hoverRule, link } from "./control.css.ts";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

export const navigationLink = style([
	link,
	{
		vars: { [hoverRule]: token("border-thick") },
		alignItems: "center",
		justifyContent: "center",
		gap: token("space-1"),
		paddingBlock: token("space-2"),
		font: token("text-caption"),
		textDecoration: "none",
		"@media": {
			[WIDE]: { gap: token("space-2"), font: token("text-body") },
		},
		"@container": {
			"(inline-size < 21rem)": { flexDirection: "column" },
		},
		selectors: {
			'&[aria-current="page"]': {
				borderBlockEnd: `${token("border-focus")} solid`,
				paddingBlockEnd: `calc(${token("space-2")} - ${token("border-focus")})`,
			},
		},
	},
]);

import { style } from "@vanilla-extract/css";
import { hoverRule, link } from "./control.css.ts";
import { token } from "./tokens.ts";

export const externalLink = style([
	link,
	{
		vars: { [hoverRule]: token("border-focus") },
		alignItems: "center",
		gap: token("space-2"),
	},
]);

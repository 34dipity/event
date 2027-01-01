import { style } from "@vanilla-extract/css";
import { hoverRule, link } from "./control.css.ts";
import { token } from "./tokens.ts";

export const wordmark = style([
	link,
	{
		vars: { [hoverRule]: token("border-focus") },
		alignItems: "center",
		font: token("text-heading-2"),
		textDecoration: "none",
	},
]);

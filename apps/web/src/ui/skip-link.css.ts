import { style } from "@vanilla-extract/css";
import { button } from "./control.css.ts";
import { margin } from "./margin.css.ts";
import { token } from "./tokens.ts";

export const skipLink = style([
	button,
	{
		marginBlock: token("space-2"),
		marginInlineStart: margin,
		selectors: {
			"&:not(:focus, :active)": {
				position: "absolute",
				clipPath: "inset(50%)",
			},
		},
	},
]);

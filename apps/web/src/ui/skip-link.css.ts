import { style } from "@vanilla-extract/css";
import { button } from "./control.css.ts";
import { margin } from "./margin.css.ts";
import { token } from "./tokens.ts";

export const skipLink = style([
	button,
	{
		position: "absolute",
		insetBlockStart: token("space-2"),
		insetInlineStart: margin,
		zIndex: 1,
		selectors: {
			"&:not(:focus, :active)": { clipPath: "inset(50%)" },
		},
	},
]);

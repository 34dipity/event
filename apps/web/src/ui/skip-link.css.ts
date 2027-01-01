import { style } from "@vanilla-extract/css";
import { button } from "./control.css.ts";

export const skipLink = style([
	button,
	{
		selectors: {
			"&:not(:focus, :active)": {
				position: "absolute",
				clipPath: "inset(50%)",
			},
		},
	},
]);

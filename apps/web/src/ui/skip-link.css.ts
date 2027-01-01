import { style } from "@vanilla-extract/css";

export const skipLink = style({
	selectors: {
		"&:not(:focus, :active)": {
			position: "absolute",
			clipPath: "inset(50%)",
		},
	},
});

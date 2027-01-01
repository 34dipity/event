import { style } from "@vanilla-extract/css";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

export const linkList = style({
	"@media": {
		[WIDE]: {
			display: "flex",
			flexWrap: "wrap",
			columnGap: token("space-8"),
		},
	},
});

import { style } from "@vanilla-extract/css";
import { margin } from "./margin.css.ts";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

export const footer = style({
	paddingBlock: `calc(${token("space-8")} - ${token("border-thick")}) ${token("space-8")}`,
	paddingInline: margin,
	borderBlockStart: `${token("border-thick")} solid`,
	"@media": {
		[WIDE]: { display: "flex", justifyContent: "flex-end" },
	},
});

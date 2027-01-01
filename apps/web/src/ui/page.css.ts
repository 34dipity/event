import { style } from "@vanilla-extract/css";
import { margin } from "./margin.css.ts";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

export const page = style({
	paddingBlock: `${token("space-4")} ${token("space-12")}`,
	paddingInline: margin,
	"@media": {
		[WIDE]: {
			paddingBlock: `${token("space-12")} ${token("space-16")}`,
		},
	},
});

export const pageTitle = style({
	marginBlockEnd: token("space-4"),
	font: token("text-heading-1-narrow"),
	"@media": { [WIDE]: { font: token("text-heading-1") } },
});

import { style } from "@vanilla-extract/css";
import { token } from "./tokens.ts";

const WIDE = "(min-width: 60rem)";

export const page = style({
	maxInlineSize: token("measure-reading"),
	marginInline: "auto",
	paddingBlock: `${token("space-4")} ${token("space-12")}`,
	paddingInline: token("space-4"),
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

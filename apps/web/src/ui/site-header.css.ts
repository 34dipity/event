import { style } from "@vanilla-extract/css";
import { hoverRule, link } from "./control.css.ts";
import { margin } from "./margin.css.ts";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

const navigationOnPhone = "22.375rem";

export const header = style({
	paddingInline: margin,
	borderBlockEnd: `${token("border-thick")} solid`,
	containerType: "inline-size",
	"@media": {
		[WIDE]: {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			justifyContent: "space-between",
			columnGap: token("space-8"),
			paddingBlock: `${token("space-4")} calc(${token("space-4")} - ${token("border-thick")})`,
		},
	},
});

export const wordmark = style([
	link,
	{
		vars: { [hoverRule]: token("border-focus") },
		alignItems: "center",
		font: token("text-heading-2"),
		textDecoration: "none",
	},
]);

export const navigation = style({
	display: "flex",
	flexWrap: "wrap",
	justifyContent: "space-between",
	maxInlineSize: navigationOnPhone,
	"@media": {
		[WIDE]: { columnGap: token("space-8"), maxInlineSize: "none" },
	},
});

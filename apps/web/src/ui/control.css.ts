import { createVar, globalStyle, style } from "@vanilla-extract/css";
import { token } from "./tokens.ts";

export const hoverRule = createVar();

const control = style({
	boxSizing: "border-box",
	display: "flex",
	minInlineSize: token("target-min"),
	minBlockSize: token("target-min"),
	":active": {
		backgroundColor: token("color-ink"),
		color: token("color-paper"),
	},
});

const ink = token("color-ink");
const beside = token("space-2");

export const link = style([
	control,
	{
		inlineSize: "fit-content",
		":active": {
			boxShadow: `calc(-1 * ${beside}) 0 ${ink}, ${beside} 0 ${ink}`,
		},
	},
]);

const border = createVar();

export const button = style([
	control,
	{
		vars: {
			[hoverRule]: token("border-thick"),
			[border]: token("border-thick"),
		},
		justifyContent: "center",
		gap: token("space-2"),
		inlineSize: "fit-content",
		paddingBlock: `calc(${token("space-2")} - ${border})`,
		paddingInline: `calc(${token("space-6")} - ${border})`,
		border: `${border} solid ${ink}`,
		backgroundColor: token("color-paper"),
		textDecoration: "none",
		"@media": {
			"(hover: hover)": {
				selectors: {
					"&:hover:not(:active)": {
						vars: { [border]: token("border-focus") },
					},
				},
			},
		},
	},
]);

globalStyle(`${button} > svg`, { marginBlockStart: token("space-1") });

export const label = style({
	position: "relative",
	"@media": {
		"(hover: hover)": {
			selectors: {
				[`${control}:hover:not(:active) > &::after`]: {
					content: "",
					position: "absolute",
					insetInline: 0,
					insetBlockEnd: 0,
					borderBlockEnd: `${hoverRule} solid`,
				},
			},
		},
	},
});

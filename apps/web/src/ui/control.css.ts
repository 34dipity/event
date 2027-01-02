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

export const buttonBorder = createVar();

export const button = style([
	control,
	{
		vars: {
			[hoverRule]: token("border-thick"),
			[buttonBorder]: token("border-thick"),
		},
		justifyContent: "center",
		gap: token("space-2"),
		inlineSize: "fit-content",
		paddingBlock: `calc(${token("space-2")} - ${buttonBorder})`,
		paddingInline: `calc(${token("space-6")} - ${buttonBorder})`,
		border: `${buttonBorder} solid ${ink}`,
		backgroundColor: token("color-paper"),
		textDecoration: "none",
		"@media": {
			"(hover: hover)": {
				selectors: {
					"&:hover:not(:active)": {
						vars: { [buttonBorder]: token("border-focus") },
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

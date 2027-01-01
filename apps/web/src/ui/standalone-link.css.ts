import { globalStyle, style } from "@vanilla-extract/css";
import { hoverRule, link } from "./control.css.ts";
import { token } from "./tokens.ts";

export const standaloneLink = style([
	link,
	{
		vars: { [hoverRule]: token("border-focus") },
		gap: token("space-2"),
		paddingBlock: token("space-2"),
	},
]);

globalStyle(`${standaloneLink} > svg`, { marginBlockStart: token("space-1") });

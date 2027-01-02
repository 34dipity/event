import { globalStyle, style } from "@vanilla-extract/css";
import { margin } from "./margin.css.ts";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

export const page = style({
	display: "grid",
	gap: token("space-4"),
	paddingBlock: `${token("space-4")} ${token("space-12")}`,
	paddingInline: margin,
	containerType: "inline-size",
	"@media": {
		[WIDE]: {
			paddingBlock: `${token("space-12")} ${token("space-16")}`,
		},
		"(prefers-reduced-motion: no-preference)": { viewTransitionName: "page" },
	},
});

globalStyle(":root", { viewTransitionName: "none" });

globalStyle("::view-transition", { pointerEvents: "none" });

globalStyle("::view-transition-group(page)", {
	animationName: "none",
	animationDuration: "0.1s",
});

export const columns = style({
	display: "grid",
	alignItems: "start",
	gap: token("space-8"),
	"@media": {
		[WIDE]: {
			gridTemplateColumns: `${token("column-spine")} minmax(0, ${token("column-main")})`,
			columnGap: `clamp(${token("space-8")}, 6.6667vi - 2rem, ${token("space-16")})`,
		},
	},
});

export const titleColumn = style({ display: "grid", gap: token("space-4") });

export const sections = style({
	display: "grid",
	gap: token("space-12"),
	"@media": { [WIDE]: { gap: token("space-16") } },
});

export const pageTitle = style({
	scrollMarginBlockStart: token("space-4"),
	outline: "none",
	boxShadow: "none",
	font: token("text-heading-1-narrow"),
	"@media": { [WIDE]: { font: token("text-heading-1") } },
});

export const section = style({ display: "grid", gap: token("space-2") });

export const sectionTitle = style({
	paddingBlockStart: token("space-4"),
	borderBlockStart: `${token("border-thick")} solid`,
	font: token("text-heading-2"),
});

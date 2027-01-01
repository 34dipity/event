import { style } from "@vanilla-extract/css";
import { margin } from "./margin.css.ts";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

export const page = style({
	display: "grid",
	gap: token("space-4"),
	paddingBlock: `${token("space-4")} ${token("space-12")}`,
	paddingInline: margin,
	"@media": {
		[WIDE]: {
			paddingBlock: `${token("space-12")} ${token("space-16")}`,
		},
	},
});

export const columns = style({
	display: "grid",
	gap: token("space-8"),
	"@media": {
		[WIDE]: {
			gridTemplateColumns: `${token("column-spine")} minmax(0, ${token("column-main")})`,
			columnGap: `clamp(${token("space-8")}, 6.6667vi - 2rem, ${token("space-16")})`,
		},
	},
});

export const titleColumn = style({
	display: "grid",
	alignContent: "start",
	gap: token("space-4"),
});

export const sections = style({
	display: "grid",
	gap: token("space-12"),
	"@media": { [WIDE]: { gap: token("space-16") } },
});

export const pageTitle = style({
	font: token("text-heading-1-narrow"),
	"@media": { [WIDE]: { font: token("text-heading-1") } },
});

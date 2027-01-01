import { globalStyle, style } from "@vanilla-extract/css";
import { dark, light, token } from "./tokens.ts";

globalStyle(":root", {
	colorScheme: "light dark",
	vars: light,
	"@media": { "(prefers-color-scheme: dark)": { vars: dark } },
});

globalStyle("h1, h2, h3, p", { margin: 0 });

export const body = style({
	margin: 0,
	backgroundColor: token("color-paper"),
	color: token("color-ink"),
	font: token("text-body"),
});

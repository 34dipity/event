import { globalStyle, style } from "@vanilla-extract/css";
import { dark, light, token } from "./tokens.ts";

globalStyle(":root", {
	backgroundColor: token("color-paper"),
	color: token("color-ink"),
	colorScheme: "light dark",
	vars: light,
	"@media": { "(prefers-color-scheme: dark)": { vars: dark } },
});

globalStyle("h1, h2, h3, p", { margin: 0 });

globalStyle("a", { color: "inherit" });

export const body = style({ margin: 0, font: token("text-body") });

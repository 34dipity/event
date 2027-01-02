import { globalStyle, style } from "@vanilla-extract/css";
import { dark, light, token } from "./tokens.ts";

globalStyle(":root", {
	backgroundColor: token("color-paper"),
	color: token("color-ink"),
	colorScheme: "light dark",
	vars: light,
	"@media": { "(prefers-color-scheme: dark)": { vars: dark } },
});

globalStyle("h1, h2, h3, p, ul", { margin: 0 });

globalStyle("h1, h2, h3", {
	overflowWrap: "anywhere",
	wordBreak: "auto-phrase",
});

globalStyle("p", { maxInlineSize: token("measure-reading") });

globalStyle("ul", { padding: 0, listStyleType: '""' });

globalStyle("a", { color: "inherit" });

globalStyle(":where(:focus-visible)", {
	outline: `${token("border-focus")} solid ${token("color-ink")}`,
	outlineOffset: token("border-focus"),
	boxShadow: `0 0 0 ${token("border-focus")} ${token("color-paper")}`,
});

export const body = style({ margin: 0, font: token("text-body") });

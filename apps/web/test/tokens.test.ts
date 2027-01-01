import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import darkTokens from "../../../design/tokens/dark.tokens.json" with {
	type: "json",
};
import lightTokens from "../../../design/tokens/light.tokens.json" with {
	type: "json",
};
import textTokens from "../../../design/tokens/text.tokens.json" with {
	type: "json",
};
import { dark, light, token } from "../src/ui/tokens.ts";

const SCHEMES = [lightTokens.color, darkTokens.color];

function values<Value>(
	group: Readonly<Record<string, string | { readonly $value: Value }>>,
): Value[] {
	return Object.values(group).flatMap((entry) =>
		typeof entry === "string" ? [] : [entry.$value],
	);
}

interface Color {
	readonly $value: { readonly components: readonly number[] };
}

/** The relative luminance of WCAG 2.2. */
function luminance({ $value: { components } }: Color): number {
	const [red = 0, green = 0, blue = 0] = components.map((part) =>
		part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4,
	);
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The contrast ratio of WCAG 2.2. */
function contrast(one: Color, other: Color): number {
	const pair = [luminance(one), luminance(other)];
	return (Math.max(...pair) + 0.05) / (Math.min(...pair) + 0.05);
}

test("token reads a token of the design by its name", () => {
	strictEqual(token("text-heading-1"), "var(--text-heading-1)");
	// @ts-expect-error: No token has the name.
	strictEqual(token("text-heading-9"), "var(--text-heading-9)");
	strictEqual(light["--color-paper"], "#ffffff");
	strictEqual(light["--space-1"], "0.25rem");
	strictEqual(light["--text-body"], "400 1.125rem/1.75 var(--font-family)");
	strictEqual(dark["--color-paper"], "#000000");
});

test("the dark scheme replaces every color and nothing else", () => {
	deepStrictEqual(
		Object.keys(dark),
		Object.keys(light).filter((name) => name.startsWith("--color-")),
	);
});

test("every reference inside a token names a token", () => {
	const names = Object.values(light).flatMap(
		(value) => value.match(/--[\w-]+/g) ?? [],
	);
	strictEqual(new Set(names).size, 1);
	deepStrictEqual(
		names.filter((name) => !(name in light)),
		[],
	);
});

test("each color has one value in both notations", () => {
	for (const { components, hex } of SCHEMES.flatMap(values)) {
		const digits = components.map((part) =>
			Math.round(part * 255)
				.toString(16)
				.padStart(2, "0"),
		);
		strictEqual(`#${digits.join("")}`, hex);
	}
});

test("text and accents reach the contrast of level AA in both schemes", () => {
	for (const { paper, ink, accent, "on-accent": onAccent } of SCHEMES) {
		ok(contrast(ink, paper) >= 4.5);
		ok(contrast(accent, paper) >= 4.5);
		ok(contrast(onAccent, accent) >= 4.5);
	}
});

test("no text is smaller than the font size that the reader sets", () => {
	for (const { fontSize } of values(textTokens.text)) {
		strictEqual(fontSize.unit, "rem");
		ok(fontSize.value >= 1);
	}
});

test("no text style has a letter spacing, which the font property leaves out", () => {
	for (const { letterSpacing } of values(textTokens.text)) {
		strictEqual(letterSpacing.value, 0);
	}
});

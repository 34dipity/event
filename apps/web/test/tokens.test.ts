import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";

const ui = await import("../src/ui/tokens.ts").catch(() => undefined);

test("token reads a token of the design by its name", () => {
	ok(ui !== undefined);
	strictEqual(ui.token("text-heading-1"), "var(--text-heading-1)");
	// @ts-expect-error: No token has the name.
	strictEqual(ui.token("text-heading-9"), "var(--text-heading-9)");
	strictEqual(ui.light["--color-paper"], "#ffffff");
	strictEqual(ui.light["--space-1"], "0.25rem");
	strictEqual(ui.light["--text-body"], "400 1.125rem/1.75 var(--font-family)");
	strictEqual(ui.dark["--color-paper"], "#000000");
});

test("the dark scheme replaces every color and nothing else", () => {
	ok(ui !== undefined);
	deepStrictEqual(
		Object.keys(ui.dark),
		Object.keys(ui.light).filter((name) => name.startsWith("--color-")),
	);
});

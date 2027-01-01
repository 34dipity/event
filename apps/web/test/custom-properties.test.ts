import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";

const ui = await import("../src/ui/custom-properties.ts").catch(
	() => undefined,
);

test("customProperties writes one value for each type of token", () => {
	ok(ui !== undefined);
	deepStrictEqual(
		ui.customProperties({
			color: {
				$type: "color",
				paper: { $value: { hex: "#ffffff" } },
				"on-accent": { $value: { hex: "#000000" } },
			},
			space: {
				$type: "dimension",
				"1": { $value: { value: 0.25, unit: "rem" } },
			},
			font: {
				family: { $value: ["Noto Sans JP", "Meiryo", "sans-serif"] },
			},
			text: {
				$type: "typography",
				body: {
					$value: {
						fontFamily: "{font.family}",
						fontSize: { value: 1.125, unit: "rem" },
						fontWeight: 400,
						lineHeight: 1.75,
					},
				},
			},
		}),
		{
			"--color-paper": "#ffffff",
			"--color-on-accent": "#000000",
			"--space-1": "0.25rem",
			"--font-family": '"Noto Sans JP", "Meiryo", sans-serif',
			"--text-body": "400 1.125rem/1.75 var(--font-family)",
		},
	);
});

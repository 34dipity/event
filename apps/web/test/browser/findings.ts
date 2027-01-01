import { AxeBuilder } from "@axe-core/playwright";
import type { Browser, Page } from "playwright-core";
import { dark, light } from "../../src/ui/tokens.ts";
import { watch } from "./watched-page.ts";

const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const SCHEMES = { light, dark };

/** Each color that a page computes, without the one that the browser alone paints on a tap. */
const COMPUTED_COLORS = `[...document.querySelectorAll("*")].flatMap((element) =>
	[null, "::before", "::after", "::marker", "::placeholder"].flatMap((part) => {
		if (part === "::placeholder" && !("placeholder" in element)) return [];
		const style = getComputedStyle(element, part);
		const names = [...style].filter((name) => name !== "-webkit-tap-highlight-color");
		const color = /(?:rgba?|(?:ok)?(?:lab|lch)|color)\\([^()]*\\)/g;
		return names.flatMap((name) => style.getPropertyValue(name).match(color) ?? []);
	}))`;

export interface Findings {
	readonly foreign: readonly string[];
	readonly errors: readonly string[];
	readonly colors: readonly string[];
	readonly violations: readonly string[];
	readonly undecided: readonly string[];
	readonly unseen: readonly string[];
}

/** React marks each element that it adopts, and the page shows no other sign of it. */
function adopted(page: Page, patience: number): Promise<boolean> {
	const marked = `Object.keys(document.querySelector("h1") ?? {})
		.some((key) => key.startsWith("__reactFiber$"))`;
	return page.waitForFunction(marked, undefined, { timeout: patience }).then(
		() => true,
		() => false,
	);
}

/** Lists the colors of a page that are neither transparent nor in its scheme. */
async function strayColors(
	page: Page,
	scheme: Record<string, string>,
): Promise<string[]> {
	const known = Object.entries(scheme)
		.filter(([name]) => name.startsWith("--color-"))
		.map(([, hex]) => {
			const parts = hex.match(/[\da-f]{2}/g) ?? [];
			return `rgb(${parts.map((part) => Number.parseInt(part, 16)).join(", ")})`;
		});
	const computed = await page.evaluate<string[]>(COMPUTED_COLORS);
	return [...new Set(computed).difference(new Set(known))]
		.filter((color) => color !== "rgba(0, 0, 0, 0)")
		.toSorted();
}

/** Visits a page once and lists what is wrong with it and what the visit never saw. */
export async function findings(
	browser: Browser,
	origin: string,
	colorScheme: "light" | "dark" = "light",
	patience = 30_000,
): Promise<Findings> {
	await using context = await browser.newContext({
		colorScheme,
		serviceWorkers: "block",
	});
	const { requests, foreign, errors } = await watch(context, origin);
	const page = await context.newPage();
	await page.goto(origin);
	const script = requests.some((address) => address.endsWith(".js"));
	const adoption = script && (await adopted(page, patience));
	const axe = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
	const measured = [...axe.passes, ...axe.violations];
	const seen = {
		"style sheet": requests.some((address) => address.endsWith(".css")),
		script,
		adoption,
		contrast: measured.some(({ id }) => id === "color-contrast"),
	};
	return {
		foreign: foreign.toSorted(),
		errors: errors.toSorted(),
		colors: await strayColors(page, SCHEMES[colorScheme]),
		violations: axe.violations.map(({ id }) => id),
		undecided: axe.incomplete.map(({ id }) => id),
		unseen: Object.entries(seen).flatMap(([name, found]) =>
			found ? [] : [name],
		),
	};
}

import { AxeBuilder } from "@axe-core/playwright";
import type { Browser } from "playwright-core";
import { type Traffic, watch } from "./watched-page.ts";

const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

interface Findings extends Traffic {
	readonly violations: readonly string[];
	readonly undecided: readonly string[];
}

/** Visits a page once and lists what is wrong with it. */
export async function findings(
	browser: Browser,
	origin: string,
	colorScheme: "light" | "dark" = "light",
): Promise<Findings> {
	await using context = await browser.newContext({
		colorScheme,
		serviceWorkers: "block",
	});
	const traffic = await watch(context, origin);
	const page = await context.newPage();
	await page.goto(origin);
	const axe = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
	return {
		...traffic,
		violations: axe.violations.map(({ id }) => id),
		undecided: axe.incomplete.map(({ id }) => id),
	};
}

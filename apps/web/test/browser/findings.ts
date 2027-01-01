import { AxeBuilder } from "@axe-core/playwright";
import type { Browser, Page } from "playwright-core";
import { watch } from "./watched-page.ts";

const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

export interface Findings {
	readonly foreign: readonly string[];
	readonly errors: readonly string[];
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
		violations: axe.violations.map(({ id }) => id),
		undecided: axe.incomplete.map(({ id }) => id),
		unseen: Object.entries(seen).flatMap(([name, found]) =>
			found ? [] : [name],
		),
	};
}

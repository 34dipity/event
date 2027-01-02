import type { Page } from "playwright-core";

/** Records the animations of each change from one page to the next. */
export async function recordFades(page: Page): Promise<void> {
	await page.evaluate(`{
		const start = document.startViewTransition.bind(document);
		const describe = ({ effect }) =>
			effect.pseudoElement + " for " + effect.getComputedTiming().duration + " ms";
		globalThis.fades = [];
		document.startViewTransition = (update) => {
			const fade = start(update);
			const found = fade.ready.then(() => document.getAnimations().map(describe));
			fades.push(fade.finished.then(() => found));
			return fade;
		};
	}`);
}

/** Waits for the end of each recorded change, and names each part that it animated. */
export async function finishedFades(page: Page): Promise<readonly string[]> {
	const found = await page.evaluate<string[][]>("Promise.all(fades)");
	return [...new Set(found.flat())].toSorted();
}

import type { Browser } from "playwright-core";
import { type Traffic, watch } from "./watched-page.ts";

/** Visits a page once and lists what is wrong with it. */
export async function findings(
	browser: Browser,
	origin: string,
): Promise<Traffic> {
	await using context = await browser.newContext({ serviceWorkers: "block" });
	const traffic = await watch(context, origin);
	const page = await context.newPage();
	await page.goto(origin);
	return traffic;
}

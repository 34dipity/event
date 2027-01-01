import type { Browser, BrowserContextOptions, Page } from "playwright-core";

/** React marks each element that it adopts, and the page shows no other sign of it. */
const ADOPTED = `Object.keys(document.querySelector("h1") ?? {})
	.some((key) => key.startsWith("__reactFiber$"))`;

/** Opens an address in a page of its own and waits until React adopts the document. */
export async function visitPage(
	browser: Browser,
	address: string,
	options: BrowserContextOptions = {},
): Promise<Page> {
	const page = await browser.newPage(options);
	await page.goto(address);
	await page.waitForFunction(ADOPTED);
	return page;
}

/** Moves the focus to the next control, which takes two keys in Safari on a Mac. */
export async function tab(page: Page): Promise<string> {
	const engine = page.context().browser()?.browserType().name();
	const twoKeys = engine === "webkit" && process.platform === "darwin";
	await page.keyboard.press(twoKeys ? "Alt+Tab" : "Tab");
	return await page.evaluate("document.activeElement.textContent");
}

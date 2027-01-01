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
	await page.evaluate("globalThis.kept = true");
	return page;
}

interface Arrival {
	readonly title: string;
	readonly marked: readonly string[];
	readonly focused: string;
	readonly scrolled: number;
	readonly kept: boolean;
}

/** Waits for the page with a title, and reads what a visitor meets there ten frames later. */
export async function arrival(page: Page, title: string): Promise<Arrival> {
	await page.waitForFunction(
		`document.title === ${JSON.stringify(title)} && ${ADOPTED}`,
	);
	return await page.evaluate(`new Promise((resolve) => {
		const name = ({ localName, textContent }) =>
			localName === "body" ? localName : localName + " " + textContent;
		const read = () => ({
			title: document.title,
			marked: [...document.querySelectorAll('[aria-current="page"]')].map(name),
			focused: name(document.activeElement),
			scrolled: scrollY,
			kept: globalThis.kept === true,
		});
		const wait = (frames) =>
			frames === 0 ? resolve(read()) : requestAnimationFrame(() => wait(frames - 1));
		wait(10);
	})`);
}

/** Moves the focus to the next control, which takes two keys in Safari on a Mac. */
export async function tab(page: Page): Promise<string> {
	const engine = page.context().browser()?.browserType().name();
	const twoKeys = engine === "webkit" && process.platform === "darwin";
	await page.keyboard.press(twoKeys ? "Alt+Tab" : "Tab");
	return await page.evaluate("document.activeElement.textContent");
}

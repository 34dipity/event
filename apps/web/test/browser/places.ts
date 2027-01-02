import type { Browser } from "playwright-core";

type Numbers = readonly number[];

async function measure(
	browser: Browser,
	address: string,
	widths: Numbers,
	script: string,
): Promise<readonly Numbers[]> {
	await using page = await browser.newPage();
	await page.goto(address);
	const found: Numbers[] = [];
	for (const width of widths) {
		await page.setViewportSize({ width, height: 640 });
		found.push(await page.evaluate<Numbers>(script));
	}
	return found;
}

/** Reads the left, top, right, and bottom edge of an element in whole pixels at each width. */
export function places(
	browser: Browser,
	address: string,
	element: string,
	widths: Numbers,
): Promise<readonly Numbers[]> {
	const script = `(() => {
		const box = document.querySelector(${JSON.stringify(element)}).getBoundingClientRect();
		return [box.left, box.top, box.right, box.bottom].map(Math.round);
	})()`;
	return measure(browser, address, widths, script);
}

/** Reads how many pixels separate each element from the next one below it at each width. */
export function gaps(
	browser: Browser,
	address: string,
	elements: string,
	widths: Numbers,
): Promise<readonly Numbers[]> {
	const script = `(() => {
		const found = [...document.querySelectorAll(${JSON.stringify(elements)})];
		const boxes = found.map((element) => element.getBoundingClientRect());
		return boxes.slice(1).map(({ top }, index) => Math.round(top - boxes[index].bottom));
	})()`;
	return measure(browser, address, widths, script);
}

import type { Browser } from "playwright-core";

/** Reads the left, top, right, and bottom edge of an element in whole pixels at each width. */
export async function places(
	browser: Browser,
	address: string,
	element: string,
	widths: readonly number[],
): Promise<readonly (readonly number[])[]> {
	await using page = await browser.newPage();
	await page.goto(address);
	const found: (readonly number[])[] = [];
	for (const width of widths) {
		await page.setViewportSize({ width, height: 640 });
		const edges = await page.evaluate<number[]>(`(() => {
			const box = document.querySelector(${JSON.stringify(element)}).getBoundingClientRect();
			return [box.left, box.top, box.right, box.bottom].map(Math.round);
		})()`);
		found.push(edges);
	}
	return found;
}

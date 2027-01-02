import type { Page } from "playwright-core";

const FAULTS = `(() => {
	const describe = (element) => {
		const box = element.getBoundingClientRect();
		const around = element.parentElement.getBoundingClientRect();
		const texts = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE);
		const lines = texts.flatMap((text) => {
			const range = document.createRange();
			range.selectNodeContents(text);
			return [...range.getClientRects()];
		});
		const faults = {
			small: element.matches("a, button") && Math.min(box.width, box.height) < 48,
			squeezed: element.matches("svg") && Math.abs(box.width - box.height) > 1,
			wide: box.left < around.left - 1 || box.right > around.right + 1,
			high: box.top < around.top - 1 || box.bottom > around.bottom + 1,
			cut: lines.some(({ left, top, right, bottom }) => {
				const middle = (top + bottom) / 2;
				return left < box.left - 1 || right > box.right + 1 || middle < box.top || middle > box.bottom;
			}),
		};
		const names = Object.keys(faults).filter((name) => faults[name]);
		return names.map((name) => name + " " + element.localName + " " + element.parentElement.textContent);
	};
	return [...document.querySelectorAll("body, body :not(script, path)")].flatMap(describe);
})()`;

/** Names each part that a page cuts or squeezes in a small window or with large text. */
export async function cramped(page: Page): Promise<readonly string[]> {
	const found: string[] = [];
	for (const size of ["100%", "200%"]) {
		await page.evaluate(`document.documentElement.style.fontSize = "${size}"`);
		for (const width of [320, 390, 1440]) {
			await page.setViewportSize({ width, height: 640 });
			const faults = await page.evaluate<string[]>(FAULTS);
			found.push(...faults.map((fault) => `${width} px, ${size}: ${fault}`));
		}
	}
	return found;
}

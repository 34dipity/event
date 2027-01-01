import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Browser } from "playwright-core";
import { serveBuiltSite } from "../build/built-site.ts";
import { alike, inEveryEngine } from "./browsers.ts";
import { findings } from "./findings.ts";

const origin = await serveBuiltSite();

test("the first page has no finding in the light and the dark scheme", async () => {
	const clean = {
		foreign: [],
		errors: [],
		colors: [],
		violations: [],
		undecided: [],
		unseen: [],
	};
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			light: await findings(browser, origin, "light"),
			dark: await findings(browser, origin, "dark"),
		})),
		alike({ light: clean, dark: clean }),
	);
});

async function layout(browser: Browser, width: number): Promise<unknown> {
	await using page = await browser.newPage({
		viewport: { width, height: 640 },
	});
	await page.goto(origin);
	return await page.evaluate(`({
		title: getComputedStyle(document.querySelector("h1")).fontSize,
		fits: document.documentElement.scrollWidth <= innerWidth,
	})`);
}

test("the first page fits a narrow screen and enlarges its title on a wide one", async () => {
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			narrow: await layout(browser, 320),
			wide: await layout(browser, 1440),
		})),
		alike({
			narrow: { title: "28px", fits: true },
			wide: { title: "36px", fits: true },
		}),
	);
});

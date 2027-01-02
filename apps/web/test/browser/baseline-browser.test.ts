import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Browser } from "playwright-core";
import { baselineBrowser, heldBuiltIns } from "./baseline-browser.ts";
import { alike, inEveryEngine } from "./browsers.ts";
import { MISSING_BUILT_INS } from "./missing-built-ins.ts";

async function heldIn(browser: Browser): Promise<readonly string[]> {
	const address = "https://planted.invalid/";
	await using page = await browser.newPage();
	await page.route(address, (route) =>
		route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
	);
	await page.goto(address);
	return await heldBuiltIns(page);
}

test("some engine holds each built-in that a baseline browser lacks", async () => {
	const held = new Set(Object.values(await inEveryEngine(heldIn)).flat());
	deepStrictEqual(
		MISSING_BUILT_INS.filter((builtIn) => !held.has(builtIn)),
		[],
	);
});

test("a baseline browser holds none of the built-ins that it lacks", async () => {
	deepStrictEqual(
		await inEveryEngine((browser) => heldIn(baselineBrowser(browser))),
		alike([]),
	);
});

import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Browser } from "playwright-core";
import { baselineBrowser, heldBuiltIns } from "./baseline-browser.ts";
import { alike, byEngine, inEveryEngine } from "./browsers.ts";
import { type Findings, findings } from "./findings.ts";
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

test("a page that calls a removed built-in fails in a baseline browser alone", async () => {
	const calls = ["Map.groupBy([], String)", "URL.parse(0)", "new URLPattern()"];
	const scripts = calls.map((call) => `<script>${call}</script>`).join("");
	const body = `<title>Planted</title><h1>Calls</h1>${scripts}`;
	const address = `data:text/html,<!doctype html><html lang="en">${body}</html>`;
	const clean: Findings = {
		foreign: [],
		errors: [],
		colors: [],
		violations: [],
		undecided: [],
		unseen: ["style sheet", "script", "adoption"],
	};
	const errors = [
		"Map.groupBy is not a function",
		"URL.parse is not a function",
		"URLPattern is not defined",
	];
	const errorsOfSafari = [
		"Can't find variable: URLPattern",
		"Map.groupBy is not a function. (In 'Map.groupBy([], String)', 'Map.groupBy' is undefined)",
		"URL.parse is not a function. (In 'URL.parse(0)', 'URL.parse' is undefined)",
	];
	deepStrictEqual(
		await inEveryEngine((browser) => findings(browser, address)),
		alike(clean),
	);
	deepStrictEqual(
		await inEveryEngine((browser) =>
			findings(baselineBrowser(browser), address),
		),
		byEngine((name) => ({
			...clean,
			errors: name === "webkit" ? errorsOfSafari : errors,
		})),
	);
});

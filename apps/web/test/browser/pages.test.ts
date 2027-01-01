import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import { serveBuiltSite } from "../build/built-site.ts";
import { alike, inEveryEngine } from "./browsers.ts";
import { findings } from "./findings.ts";

const origin = await serveBuiltSite();

test("the first page has no finding in the light and the dark scheme", async () => {
	const clean = {
		foreign: [],
		errors: [],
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

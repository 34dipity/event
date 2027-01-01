import { type BrowserType, chromium, firefox, webkit } from "playwright-core";

const { BROWSERS = "chromium firefox webkit" } = process.env;

/** An unknown or empty name throws, so a typing error never skips an engine. */
export function enginesNamed(names: string): BrowserType[] {
	return names.split(" ").map((name) => {
		const engine = [chromium, firefox, webkit].find((it) => it.name() === name);
		if (engine === undefined) throw new Error(`No engine is named "${name}".`);
		return engine;
	});
}

export const engines: readonly BrowserType[] = enginesNamed(BROWSERS);

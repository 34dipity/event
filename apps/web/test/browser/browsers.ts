import { after } from "node:test";
import type { Browser } from "playwright-core";
import { engines } from "./engines.ts";

const browsers = await Promise.all(engines.map((engine) => engine.launch()));

after(() => Promise.all(browsers.map((browser) => browser.close())));

/** Runs a probe in every engine at once and names each result by its engine. */
export async function inEveryEngine<T>(
	probe: (browser: Browser) => Promise<T>,
): Promise<Record<string, T>> {
	const results = browsers.map(
		async (browser) =>
			[browser.browserType().name(), await probe(browser)] as const,
	);
	return Object.fromEntries(await Promise.all(results));
}

/** The results of a probe whose value depends on the name of the engine. */
export function byEngine<T>(value: (name: string) => T): Record<string, T> {
	return Object.fromEntries(
		engines.map((engine) => [engine.name(), value(engine.name())]),
	);
}

/** The results of a probe that returns the same value in every engine. */
export function alike<T>(value: T): Record<string, T> {
	return byEngine(() => value);
}

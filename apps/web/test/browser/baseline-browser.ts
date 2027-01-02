import type {
	Browser,
	BrowserContext,
	BrowserContextOptions,
	Page,
} from "playwright-core";
import { MISSING_BUILT_INS } from "./missing-built-ins.ts";

const HELD = `(() => {
	const above = Object.getPrototypeOf;
	const live = {
		"AsyncIterator.prototype": above(above((async function* () {}).prototype)),
		"Iterator.prototype": above(above([].values())),
		"TypedArray.prototype": above(Int8Array.prototype),
	};
	const follow = (path) =>
		path.split(".").reduce((value, key) => value?.[key], globalThis);
	return ${JSON.stringify(MISSING_BUILT_INS)}.flatMap((builtIn) => {
		const [path, name] = builtIn.split(" ");
		const holder = live[path] ?? follow(path);
		const key = name.startsWith("Symbol.") ? follow(name) : name;
		const held = holder !== undefined && key in holder;
		return held ? [{ builtIn, holder, key }] : [];
	});
})()`;

const REMOVAL = `for (const { holder, key } of ${HELD})
	Reflect.deleteProperty(holder, key);`;

export function baselineBrowser(browser: Browser): Browser {
	const newContext = async (
		options?: BrowserContextOptions,
	): Promise<BrowserContext> => {
		const context = await browser.newContext(options);
		await context.addInitScript(REMOVAL);
		return context;
	};
	return new Proxy(browser, {
		get: (target, name): unknown =>
			name === "newContext" ? newContext : Reflect.get(target, name),
	});
}

export function heldBuiltIns(page: Page): Promise<readonly string[]> {
	return page.evaluate(`${HELD}.map(({ builtIn }) => builtIn)`);
}

import { deepStrictEqual, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { engines, enginesNamed } from "./engines.ts";

test("enginesNamed returns every named engine and refuses any other name", () => {
	const names = enginesNamed("webkit firefox").map((engine) => engine.name());
	deepStrictEqual(names, ["webkit", "firefox"]);
	throws(() => enginesNamed("chromium netscape"), /"netscape"/);
	throws(() => enginesNamed(""), /""/);
});

test("the run covers the engines that BROWSERS names, or all three", () => {
	const { BROWSERS = "chromium firefox webkit" } = process.env;
	const names = engines.map((engine) => engine.name());
	strictEqual(names.join(" "), BROWSERS);
});

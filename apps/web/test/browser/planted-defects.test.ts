import { deepStrictEqual } from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { type TestContext, test } from "node:test";
import { alike, inEveryEngine } from "./browsers.ts";
import { findings } from "./findings.ts";

async function serve(t: TestContext, body: string): Promise<string> {
	const page = `<!doctype html><html lang="en"><title>Planted</title>${body}</html>`;
	const server = createServer((_, response) => {
		response.setHeader("Content-Type", "text/html; charset=utf-8").end(page);
	}).listen(0, "127.0.0.1");
	await once(server, "listening");
	t.after(() => server.close());
	const address = server.address();
	if (typeof address !== "object" || address === null) {
		throw new Error("The fixture server has no TCP address.");
	}
	return `http://127.0.0.1:${address.port}`;
}

test("a document without a defect causes no finding", async (t) => {
	const origin = await serve(t, "<h1>Plain text</h1>");
	const clean = { foreign: [], errors: [], violations: [], undecided: [] };
	const plain = { ...clean, unseen: ["style sheet", "script", "adoption"] };
	deepStrictEqual(
		await inEveryEngine(async (browser) => [
			await findings(browser, origin, "light"),
			await findings(browser, origin, "dark"),
		]),
		alike([plain, plain]),
	);
});

test("a page without text leaves the contrast unseen", async (t) => {
	const origin = await serve(t, "");
	deepStrictEqual(
		await inEveryEngine(
			async (browser) => (await findings(browser, origin)).unseen,
		),
		alike(["style sheet", "script", "adoption", "contrast"]),
	);
});

test("a script that adopts no element leaves the adoption unseen", async (t) => {
	const origin = await serve(t, `<h1>Static</h1><script src="/a.js"></script>`);
	deepStrictEqual(
		await inEveryEngine(
			async (browser) => (await findings(browser, origin, "light", 500)).unseen,
		),
		alike(["style sheet", "adoption"]),
	);
});

test("pale text in the dark scheme alone violates the contrast rule", async (t) => {
	const origin = await serve(
		t,
		"<style>@media (prefers-color-scheme: dark) { p { color: #ccc } }</style><p>Pale text</p>",
	);
	deepStrictEqual(
		await inEveryEngine(async (browser) => [
			(await findings(browser, origin, "light")).violations,
			(await findings(browser, origin, "dark")).violations,
		]),
		alike([[], ["color-contrast"]]),
	);
});

test("adjacent targets of nine pixels violate the target size rule", async (t) => {
	const target = `<button style="all: unset; display: block; width: 9px; height: 9px" aria-label="Small"></button>`;
	const origin = await serve(t, target + target);
	deepStrictEqual(
		await inEveryEngine(
			async (browser) => (await findings(browser, origin)).violations,
		),
		alike(["target-size"]),
	);
});

test("text on a gradient leaves the contrast rule undecided", async (t) => {
	const origin = await serve(
		t,
		`<p style="background: linear-gradient(#fff, #000)">Text</p>`,
	);
	deepStrictEqual(
		await inEveryEngine(
			async (browser) => (await findings(browser, origin)).undecided,
		),
		alike(["color-contrast"]),
	);
});

test("an image and a socket of another origin are foreign requests", async (t) => {
	const origin = await serve(
		t,
		`<img alt="" src="https://planted.invalid/a.png"><script>new WebSocket("wss://planted.invalid/b")</script>`,
	);
	deepStrictEqual(
		await inEveryEngine(async (browser) =>
			(await findings(browser, origin)).foreign.toSorted(),
		),
		alike(["https://planted.invalid/a.png", "wss://planted.invalid/b"]),
	);
});

test("a console error and an uncaught error are errors of the page", async (t) => {
	const origin = await serve(
		t,
		`<script>console.error("planted report"); throw new Error("planted throw")</script>`,
	);
	deepStrictEqual(
		await inEveryEngine(async (browser) =>
			(await findings(browser, origin)).errors.toSorted(),
		),
		alike(["planted report", "planted throw"]),
	);
});

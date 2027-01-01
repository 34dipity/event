import { deepStrictEqual } from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { type TestContext, test } from "node:test";
import { alike, inEveryEngine } from "./browsers.ts";
import { type Findings, findings } from "./findings.ts";

const PLAIN: Findings = {
	foreign: [],
	errors: [],
	colors: [],
	violations: [],
	undecided: [],
	unseen: ["style sheet", "script", "adoption"],
};

async function serve(t: TestContext, body: string): Promise<string> {
	const page = `<!doctype html><html lang="en"><title>Planted</title>${body}</html>`;
	const server = createServer(({ url }, response) => {
		const script = url === "/a.js";
		const type = `text/${script ? "javascript" : "html"}; charset=utf-8`;
		response.setHeader("Content-Type", type).end(script ? "" : page);
	}).listen(0, "127.0.0.1");
	await once(server, "listening");
	t.after(() => server.close());
	const address = server.address();
	if (typeof address !== "object" || address === null) {
		throw new Error("The fixture server has no TCP address.");
	}
	return `http://127.0.0.1:${address.port}`;
}

async function found(
	t: TestContext,
	body: string,
	colorScheme: "light" | "dark" = "light",
): Promise<Record<string, Findings>> {
	const origin = await serve(t, body);
	return inEveryEngine((browser) =>
		findings(browser, origin, colorScheme, 500),
	);
}

test("a document without a defect causes no finding", async (t) => {
	const body = "<h1>Plain text</h1>";
	deepStrictEqual(await found(t, body, "light"), alike(PLAIN));
	deepStrictEqual(await found(t, body, "dark"), alike(PLAIN));
});

test("a page without text leaves the contrast unseen", async (t) => {
	const unseen = [...PLAIN.unseen, "contrast"];
	deepStrictEqual(await found(t, ""), alike({ ...PLAIN, unseen }));
});

test("a script that adopts no element leaves the adoption unseen", async (t) => {
	const body = `<h1>Static</h1><script src="/a.js"></script>`;
	const unseen = ["style sheet", "adoption"];
	deepStrictEqual(await found(t, body), alike({ ...PLAIN, unseen }));
});

test("pale text in the dark scheme alone violates the contrast rule", async (t) => {
	const body =
		"<style>@media (prefers-color-scheme: dark) { p { color: #ccc } }</style><p>Pale text</p>";
	const colors = ["rgb(204, 204, 204)"];
	const violations = ["color-contrast"];
	deepStrictEqual(await found(t, body, "light"), alike(PLAIN));
	deepStrictEqual(
		await found(t, body, "dark"),
		alike({ ...PLAIN, colors, violations }),
	);
});

test("a color that the scheme does not hold is a finding", async (t) => {
	const body = `<style>p::before { content: "1"; color: #d12b0e }</style><h1 style="box-shadow: 0 0 1px #010203">Colors</h1><p>Text</p>`;
	const shadow = "rgb(1, 2, 3)";
	const accent = "rgb(209, 43, 14)";
	deepStrictEqual(
		await found(t, body, "light"),
		alike({ ...PLAIN, colors: [shadow] }),
	);
	deepStrictEqual(
		await found(t, body, "dark"),
		alike({ ...PLAIN, colors: [shadow, accent] }),
	);
});

test("adjacent targets of nine pixels violate the target size rule", async (t) => {
	const target = `<button style="all: unset; display: block; width: 9px; height: 9px" aria-label="Small"></button>`;
	const violations = ["target-size"];
	deepStrictEqual(
		await found(t, `<h1>Targets</h1>${target}${target}`),
		alike({ ...PLAIN, violations }),
	);
});

test("text on a gradient leaves the contrast rule undecided", async (t) => {
	const body = `<h1>Plain text</h1><p style="background: linear-gradient(#fff, #000)">Text</p>`;
	const undecided = ["color-contrast"];
	deepStrictEqual(await found(t, body), alike({ ...PLAIN, undecided }));
});

test("an image and a socket of another origin are foreign requests", async (t) => {
	const body = `<h1>Traffic</h1><img alt="" src="https://planted.invalid/a.png"><script>new WebSocket("wss://planted.invalid/b")</script>`;
	const foreign = ["https://planted.invalid/a.png", "wss://planted.invalid/b"];
	deepStrictEqual(await found(t, body), alike({ ...PLAIN, foreign }));
});

test("a console error and an uncaught error are errors of the page", async (t) => {
	const body = `<h1>Errors</h1><script>console.error("planted report"); throw new Error("planted throw")</script>`;
	const errors = ["planted report", "planted throw"];
	deepStrictEqual(await found(t, body), alike({ ...PLAIN, errors }));
});

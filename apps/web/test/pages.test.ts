import {
	deepStrictEqual,
	doesNotMatch,
	match,
	ok,
	strictEqual,
} from "node:assert/strict";
import { test } from "node:test";
import { serveSource } from "./development-site.ts";

const origin = await serveSource();

test("the server renders the first page as a document in Japanese", async () => {
	const response = await fetch(origin);
	match(await response.text(), /<html lang="ja">/);
});

test("the first page names the events in its title, its heading, and its sentence", async () => {
	const document = await (await fetch(origin)).text();
	match(document, /<title>イベントを探す \| event<\/title>/);
	match(document, /<h1[^>]*>イベントを探す<\/h1>/);
	match(document, /<\/time>からのイベントを掲載する準備をしています。<\/p>/);
});

test("every page stands below the name of the site, which leads to the first page", async () => {
	const document = await (await fetch(origin)).text();
	match(
		document,
		/<header[^>]*><a [^>]*href="\/"[^>]*>event<\/a>.*<\/header><main[^>]*>.*<h1/,
	);
	strictEqual(document.match(/<main[ >]/g)?.length, 1);
});

test("the name of the site never counts as the link of the open page", async () => {
	const document = await (await fetch(origin)).text();
	const attributes = /<a ([^>]*)>event<\/a>/.exec(document)?.[1] ?? "";
	match(attributes, /href="\/"/);
	doesNotMatch(attributes, /aria-current/);
});

function plainText(markup = ""): string {
	return markup.replaceAll(/<[^>]*>/g, "");
}

function linksIn(landmark: string, document: string): string[] {
	const markup =
		new RegExp(`<${landmark}[ >].*</${landmark}>`).exec(document)?.[0] ?? "";
	return [...markup.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)].map(
		([, address, content]) => `${plainText(content)} ${address}`,
	);
}

async function markedLinks(path: string): Promise<string[]> {
	const document = await (await fetch(new URL(path, origin))).text();
	const marked = /<a [^>]*aria-current="page"[^>]*>(.*?)<\/a>/g;
	return [...document.matchAll(marked)].map(([, content]) =>
		plainText(content),
	);
}

test("the header names its navigation and leads to each part of the site", async () => {
	const document = await (await fetch(origin)).text();
	match(document, /<header.*<nav [^>]*aria-label="メイン".*<\/header>/);
	deepStrictEqual(linksIn("header", document), [
		"event /",
		"イベント /",
		"サイトについて /about",
	]);
});

test("the navigation marks the part of the site that holds the open page", async () => {
	deepStrictEqual(await markedLinks("/"), ["イベント"]);
	deepStrictEqual(await markedLinks("/about"), ["サイトについて"]);
});

test("an address in capitals still marks the part of its page", async () => {
	deepStrictEqual(await markedLinks("/ABOUT"), ["サイトについて"]);
});

test("an unknown address belongs to no part of the site", async () => {
	deepStrictEqual(await markedLinks("/nowhere"), []);
});

test("the server answers only GET and HEAD requests", async () => {
	const written = await fetch(origin, { method: "POST" });
	strictEqual(written.status, 405);
	strictEqual(written.headers.get("allow"), "GET, HEAD");
	const head = await fetch(origin, { method: "HEAD" });
	strictEqual(head.status, 200);
	strictEqual(await head.text(), "");
});

test("the first page shows the current date in Japan", async () => {
	const earliest = Temporal.Now.plainDateISO("Asia/Tokyo").toString();
	const response = await fetch(origin);
	const latest = Temporal.Now.plainDateISO("Asia/Tokyo").toString();
	const shown = /<time datetime="([^"]+)">/i.exec(await response.text())?.[1];
	strictEqual(response.status, 200);
	ok(shown === earliest || shown === latest, `The page shows ${shown}.`);
});

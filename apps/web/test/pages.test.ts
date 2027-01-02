import {
	deepStrictEqual,
	doesNotMatch,
	match,
	notStrictEqual,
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
		/<header[^>]*><a [^>]*href="\/"[^>]*>(<span[^>]*>)?event<.*<\/header><main[^>]*>.*<h1/,
	);
	strictEqual(document.match(/<main[ >]/g)?.length, 1);
});

test("the name of the site never counts as the link of the open page", async () => {
	const document = await (await fetch(origin)).text();
	const name = /<a ([^>]*)>(?:<span[^>]*>)?event</;
	const attributes = name.exec(document)?.[1] ?? "";
	match(attributes, /href="\/"/);
	doesNotMatch(attributes, /aria-current/);
});

test("the title of a page has an address and can hold the focus", async () => {
	const document = await (await fetch(origin)).text();
	match(document, /<h1 [^>]*id="page-title" tabindex="-1"[^>]*>/i);
});

function plainText(markup = ""): string {
	return markup.replaceAll(/<[^>]*>/g, "");
}

test("the first link of a page leads past the header to its title", async () => {
	const document = await (await fetch(origin)).text();
	const first = /<body[^>]*><a ([^>]*)>(.*?)<\/a><header/.exec(document);
	match(first?.[1] ?? "", /href="#page-title"/);
	match(
		first?.[2] ?? "",
		/^<svg [^>]*aria-hidden="true"[^>]*><path d="M12 3V20M19 13L12 20L5 13">/,
	);
	strictEqual(plainText(first?.[2]), "本文へ移動");
});

function markupOf(landmark: string, document: string): string {
	const element = new RegExp(`<${landmark}[ >].*</${landmark}>`);
	return element.exec(document)?.[0] ?? "";
}

function linesIn(landmark: string, document: string): string[] {
	return markupOf(landmark, document)
		.replaceAll(/<!--.*?-->/g, "")
		.replaceAll(/<h1[^>]*>/g, "# ")
		.replaceAll(/<h2[^>]*>/g, "## ")
		.split(/<[^>]*>|(?<=。)/)
		.filter((line) => line !== "");
}

function linksIn(landmark: string, document: string): string[] {
	const link = /<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g;
	return [...markupOf(landmark, document).matchAll(link)].map(
		([, address, content]) => `${plainText(content)} ${address}`,
	);
}

test("the page about the site states what it lists and how it checks that", async () => {
	const document = await (await fetch(new URL("/about", origin))).text();
	match(document, /<title>サイトについて \| event<\/title>/);
	deepStrictEqual(linesIn("main", document), [
		"# サイトについて",
		"## 目的",
		"eventは、日付と地域でイベントを探すサイトです。",
		"展示、コラボカフェ、ポップアップストア、同人誌即売会、祭り、見本市、カンファレンスなどを扱います。",
		"申し込みと詳しい内容は、公式ページへ案内します。",
		"## 掲載する情報",
		"名称、日時、会場、住所、料金、予約の要否、主催団体、分類、開催状態を掲載します。",
		"公式ページの文章は転載しません。",
		"短い説明は、公式ページで確かめた事実から新しく書いています。",
		"主催の欄には団体の名称を掲載し、個人の氏名は掲載しません。",
		"広告とアフィリエイトリンクはありません。",
		"## 確認の方法",
		"AIエージェントが公式ページを読み、記録を作ります。",
		"別のAIエージェントが、記録を公式ページと照合します。",
		"イベントのページには、情報源と最終確認の日時を示します。",
		"最終確認の後に、日程や料金が変わることがあります。",
		"出かける前に、公式ページで確かめてください。",
		"## 検索の条件とURL",
		"検索の条件はURLに入ります。",
		"URLを保存または共有すると、同じ条件の一覧を開けます。",
	]);
});

test("the coverage page leads to each platform whose events the site leaves out", async () => {
	const document = await (await fetch(new URL("/coverage", origin))).text();
	match(document, /<title>収録範囲 \| event<\/title>/);
	deepStrictEqual(linesIn("main", document), [
		"# 収録範囲",
		"公式ページで日程と会場を確かめたイベントを収録しています。",
		"一覧にないイベントもあります。",
		"## 収録していないイベント基盤",
		"次の基盤に掲載されたイベントは、収録していません。",
		"各基盤のサイトで探せます。",
		"connpass",
		"Doorkeeper",
		"TECH PLAY",
		"Peatix",
	]);
	deepStrictEqual(linksIn("main", document), [
		"connpass https://connpass.com/",
		"Doorkeeper https://www.doorkeeper.jp/",
		"TECH PLAY https://techplay.jp/",
		"Peatix https://peatix.com/",
	]);
});

test("an unknown address answers 404 with a page that leads to the events", async () => {
	const response = await fetch(new URL("/nowhere", origin));
	const document = await response.text();
	strictEqual(response.status, 404);
	match(document, /<title>ページが見つかりません \| event<\/title>/);
	deepStrictEqual(linesIn("main", document), [
		"# ページが見つかりません",
		"URLが変わったか、ページがなくなりました。",
		"イベントを探す",
	]);
	deepStrictEqual(linksIn("main", document), ["イベントを探す /"]);
});

test("no cache keeps the answer for an unknown address", async () => {
	const missing = await fetch(new URL("/nowhere", origin));
	strictEqual(missing.headers.get("cache-control"), "no-store");
	const found = await fetch(origin);
	notStrictEqual(found.headers.get("cache-control"), "no-store");
});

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
		"収録範囲 /coverage",
		"サイトについて /about",
	]);
});

test("the footer names its navigation apart and leads to the same parts", async () => {
	const document = await (await fetch(origin)).text();
	match(
		document,
		/<\/main><footer.*<nav [^>]*aria-label="フッター".*<\/footer>/,
	);
	deepStrictEqual(linksIn("footer", document), [
		"イベント /",
		"収録範囲 /coverage",
		"サイトについて /about",
	]);
});

function hiddenIconsIn(landmark: string, document: string): string[] {
	const icon =
		/<svg [^>]*aria-hidden="true"[^>]*><path d="(.{12}).*?<\/svg>(.*?)<\/a>/g;
	return [...markupOf(landmark, document).matchAll(icon)].map(
		([, start, label]) => `${start} ${plainText(label)}`,
	);
}

test("an icon that assistive technology skips stands before each label of the navigation", async () => {
	const document = await (await fetch(origin)).text();
	const icons = [
		"M9 5H21M9 12 イベント",
		"M2 14L12 19. 収録範囲",
		"M12 11V18M12 サイトについて",
	];
	deepStrictEqual(hiddenIconsIn("header", document), icons);
	deepStrictEqual(hiddenIconsIn("footer", document), icons);
});

test("an icon after its name marks each link that leaves the site", async () => {
	const document = await (await fetch(new URL("/coverage", origin))).text();
	const link =
		/<a [^>]*href="https:[^>]*>(.*?)<svg [^>]*aria-hidden="true"[^>]*><path d="([^"]*)"/g;
	deepStrictEqual(
		[...document.matchAll(link)].map(
			([, name, path]) => `${plainText(name)} ${path}`,
		),
		[
			"connpass M10 4H4V20H20V14M20 11V4H13M20 4L10 14",
			"Doorkeeper M10 4H4V20H20V14M20 11V4H13M20 4L10 14",
			"TECH PLAY M10 4H4V20H20V14M20 11V4H13M20 4L10 14",
			"Peatix M10 4H4V20H20V14M20 11V4H13M20 4L10 14",
		],
	);
});

test("the navigation marks the part of the site that holds the open page", async () => {
	deepStrictEqual(await markedLinks("/"), ["イベント"]);
	deepStrictEqual(await markedLinks("/coverage"), ["収録範囲"]);
	deepStrictEqual(await markedLinks("/about"), ["サイトについて"]);
});

test("an address in capitals still marks the part of its page", async () => {
	deepStrictEqual(await markedLinks("/ABOUT"), ["サイトについて"]);
});

test("an unknown address belongs to no part of the site", async () => {
	deepStrictEqual(await markedLinks("/nowhere"), []);
	deepStrictEqual(await markedLinks("/about/nowhere"), []);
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

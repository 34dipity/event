import { deepStrictEqual, match, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Browser, Page } from "playwright-core";
import { serveBuiltSite } from "../build/built-site.ts";
import { baselineBrowser } from "./baseline-browser.ts";
import { alike, byEngine, inEveryEngine } from "./browsers.ts";
import { cramped } from "./cramped.ts";
import { finishedFades, recordFades } from "./fades.ts";
import { findings } from "./findings.ts";
import { looks } from "./looks.ts";
import { gaps, places } from "./places.ts";
import { arrival, tab, visitPage } from "./visit.ts";
import { watch } from "./watched-page.ts";

const origin = await serveBuiltSite();

const CLEAN = {
	foreign: [],
	errors: [],
	colors: [],
	violations: [],
	undecided: [],
	unseen: [],
};

async function visits(browser: Browser, path: string): Promise<unknown> {
	const address = new URL(path, origin).href;
	return {
		light: await findings(browser, address, "light"),
		dark: await findings(browser, address, "dark"),
	};
}

test("each part of the site has no finding in the light and the dark scheme", async () => {
	const clean = { light: CLEAN, dark: CLEAN };
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			events: await visits(browser, "/"),
			coverage: await visits(browser, "/coverage"),
			about: await visits(browser, "/about"),
		})),
		alike({ events: clean, coverage: clean, about: clean }),
	);
});

const STATUS_REPORT =
	"Failed to load resource: the server responded with a status of 404 (Not Found)";

test("the page for an unknown address has no finding but the report of its status", async () => {
	deepStrictEqual(
		await inEveryEngine((browser) => visits(browser, "/nowhere")),
		byEngine((name) => {
			const errors = name === "firefox" ? [] : [STATUS_REPORT];
			return { light: { ...CLEAN, errors }, dark: { ...CLEAN, errors } };
		}),
	);
});

const RING = "ink outline of 3px at 3px; shadow of paper 0px 0px 0px 3px";

const INVERTED =
	"ink surface; shadow of ink -8px 0px 0px 0px, ink 8px 0px 0px 0px";

function looksOn(path: string, control: string): Promise<unknown> {
	const address = new URL(path, origin).href;
	return inEveryEngine((browser) =>
		looks(browser, control, (page) => page.goto(address)),
	);
}

test("the link that skips the header shows each state of a secondary button", async () => {
	const control = "body > a";
	const reach = async (page: Page): Promise<void> => {
		await page.goto(origin);
		await page.focus(control);
	};
	const focus = `ink text; ink border of 2px; paper surface; ${RING}`;
	const pressed = "paper text; ink border of 2px; ink surface";
	deepStrictEqual(
		await inEveryEngine((browser) => looks(browser, control, reach)),
		byEngine((name) => {
			const states = {
				rest: focus,
				focus,
				hover: `ink text; ink border of 3px; ink rule of 2px; paper surface; ${RING}`,
				pressed: name === "webkit" ? pressed : `${pressed}; ${RING}`,
			};
			return { light: states, dark: states };
		}),
	);
});

test("the name of the site shows each state of the design", async () => {
	const states = {
		rest: "ink text",
		focus: `ink text; ${RING}`,
		hover: "ink text; ink rule of 3px",
		pressed: `paper text; ${INVERTED}`,
	};
	deepStrictEqual(
		await looksOn("/", "header > a"),
		alike({ light: states, dark: states }),
	);
});

test("a link of the navigation shows each state of the design", async () => {
	const states = {
		rest: "ink text",
		focus: `ink text; ${RING}`,
		hover: "ink text; ink rule of 2px",
		pressed: `paper text; ${INVERTED}`,
	};
	deepStrictEqual(
		await looksOn("/", 'header a[href="/coverage"]'),
		alike({ light: states, dark: states }),
	);
});

test("a thick rule marks the open part of the site in each state", async () => {
	const mark = "ink border of 0px 0px 3px";
	const states = {
		rest: `ink text; ${mark}`,
		focus: `ink text; ${mark}; ${RING}`,
		hover: `ink text; ${mark}; ink rule of 2px`,
		pressed: `paper text; paper border of 0px 0px 3px; ${INVERTED}`,
	};
	deepStrictEqual(
		await looksOn("/coverage", 'header a[href="/coverage"]'),
		alike({ light: states, dark: states }),
	);
});

test("a standalone link shows each state of the design", async () => {
	const states = {
		rest: "ink text; underline",
		focus: `ink text; underline; ${RING}`,
		hover: "ink text; underline; ink rule of 3px",
		pressed: `paper text; underline; ${INVERTED}`,
	};
	deepStrictEqual(
		await looksOn("/", "footer a"),
		alike({ light: states, dark: states }),
	);
});

async function margins(browser: Browser, path: string): Promise<unknown> {
	const address = new URL(path, origin).href;
	const widths = [320, 390, 959, 960, 1440, 1920];
	const titles = await places(browser, address, "h1", widths);
	return titles.map(([left]) => left);
}

test("the title of each page begins at the margin of the design", async () => {
	const expected = [16, 16, 28, 32, 96, 336];
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			events: await margins(browser, "/"),
			coverage: await margins(browser, "/coverage"),
			about: await margins(browser, "/about"),
			unknown: await margins(browser, "/nowhere"),
		})),
		alike({
			events: expected,
			coverage: expected,
			about: expected,
			unknown: expected,
		}),
	);
});

test("a link to another site shows each state of the design", async () => {
	const states = {
		rest: "ink text; underline",
		focus: `ink text; underline; ${RING}`,
		hover: "ink text; underline; ink rule of 3px",
		pressed: `paper text; underline; ${INVERTED}`,
	};
	deepStrictEqual(
		await looksOn("/coverage", "main a"),
		alike({ light: states, dark: states }),
	);
});

test("the link that skips the header lies over it on focus alone", async () => {
	const script = `(() => {
		const link = document.querySelector("body > a");
		const { left, top, height } = link.getBoundingClientRect();
		const icon = link.querySelector("svg").getBoundingClientRect();
		const front = document.elementFromPoint(left + 24, top + 24);
		return {
			shown: link.contains(front),
			link: [left, top, height],
			icon: icon.top,
			header: document.querySelector("header").getBoundingClientRect().top,
		};
	})()`;
	const read = async (browser: Browser, width: number): Promise<unknown> => {
		await using page = await browser.newPage({
			viewport: { width, height: 640 },
		});
		await page.goto(origin);
		const before = await page.evaluate(script);
		await page.focus("body > a");
		return { before, after: await page.evaluate(script) };
	};
	const phone = { link: [16, 8, 48], icon: 20, header: 0 };
	const desktop = { link: [96, 8, 48], icon: 20, header: 0 };
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			phone: await read(browser, 390),
			desktop: await read(browser, 1440),
		})),
		alike({
			phone: {
				before: { shown: false, ...phone },
				after: { shown: true, ...phone },
			},
			desktop: {
				before: { shown: false, ...desktop },
				after: { shown: true, ...desktop },
			},
		}),
	);
});

test("the link that skips the header moves the focus and the view to the title", async () => {
	const script = `(() => {
		const { outlineStyle, boxShadow } = getComputedStyle(document.activeElement);
		return {
			focused: document.activeElement.textContent,
			ring: [outlineStyle, boxShadow],
			top: document.activeElement.getBoundingClientRect().top,
		};
	})()`;
	const read = async (browser: Browser): Promise<unknown> => {
		const address = new URL("/coverage", origin).href;
		const viewport = { width: 390, height: 640 };
		await using page = await visitPage(browser, address, { viewport });
		const link = await tab(page);
		await page.keyboard.press("Enter");
		const title = await page.evaluate(script);
		return { link, title, next: await tab(page) };
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			link: "本文へ移動",
			title: { focused: "収録範囲", ring: ["none", "none"], top: 16 },
			next: "connpass",
		}),
	);
});

test("the keyboard reaches each control in the order of the document", async () => {
	const order = [
		"本文へ移動",
		"event",
		"イベント",
		"収録範囲",
		"サイトについて",
		"connpass",
		"Doorkeeper",
		"TECH PLAY",
		"Peatix",
		"イベント",
		"収録範囲",
		"サイトについて",
	];
	const walk = async (browser: Browser): Promise<readonly string[]> => {
		const address = new URL("/coverage", origin).href;
		await using page = await visitPage(browser, address);
		const reached: string[] = [];
		for (const _ of order) reached.push(await tab(page));
		return reached;
	};
	deepStrictEqual(await inEveryEngine(walk), alike(order));
});

test("each list has an empty marker instead of none so that Safari announces a list", async () => {
	const script = `[...document.querySelectorAll("ul")].map(
		(list) => getComputedStyle(list).listStyleType,
	)`;
	const read = async (browser: Browser): Promise<unknown> => {
		await using page = await browser.newPage();
		await page.goto(new URL("/coverage", origin).href);
		return await page.evaluate(script);
	};
	deepStrictEqual(await inEveryEngine(read), alike(['""', '""', '""']));
});

test("a click on a link of the site moves the focus to the title of its page", async () => {
	const read = async (browser: Browser): Promise<unknown> => {
		const address = new URL("/coverage", origin).href;
		const viewport = { width: 390, height: 640 };
		await using page = await visitPage(browser, address, { viewport });
		await page.click('footer a[href="/about"]');
		return await arrival(page, "サイトについて | event");
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			title: "サイトについて | event",
			marked: ["a サイトについて"],
			focused: "h1 サイトについて",
			scrolled: 0,
			kept: true,
		}),
	);
});

test("a click on the navigation fades to the page that it opens", async () => {
	const title = "サイトについて | event";
	const read = async (browser: Browser): Promise<unknown> => {
		const motion = { reducedMotion: "no-preference" } as const;
		await using page = await visitPage(browser, origin, motion);
		await recordFades(page);
		await page.click('header a[href="/about"]');
		await arrival(page, title);
		const fades = await finishedFades(page);
		return { fades, ...(await arrival(page, title)) };
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			fades: [
				"::view-transition-new(page) for 100 ms",
				"::view-transition-old(page) for 100 ms",
			],
			title,
			marked: ["a サイトについて"],
			focused: "h1 サイトについて",
			scrolled: 0,
			kept: true,
		}),
	);
});

test("a visitor who prefers less motion meets the next page without a fade", async () => {
	const read = async (browser: Browser): Promise<unknown> => {
		const motion = { reducedMotion: "reduce" } as const;
		await using page = await visitPage(browser, origin, motion);
		await recordFades(page);
		await page.click('header a[href="/about"]');
		const { marked, focused } = await arrival(page, "サイトについて | event");
		return { marked, focused, fades: await finishedFades(page) };
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			marked: ["a サイトについて"],
			focused: "h1 サイトについて",
			fades: [],
		}),
	);
});

test("a step back and a jump inside a page reach their place without a fade", async () => {
	const title = "イベントを探す | event";
	const read = async (browser: Browser): Promise<unknown> => {
		const motion = { reducedMotion: "no-preference" } as const;
		await using page = await visitPage(browser, origin, motion);
		await page.click('header a[href="/about"]');
		await arrival(page, "サイトについて | event");
		await recordFades(page);
		await page.goBack();
		const back = await arrival(page, title);
		await page.press("body > a", "Enter");
		const jump = await arrival(page, title);
		const fades = await finishedFades(page);
		return { back: back.focused, jump: jump.focused, fades };
	};
	const focused = "h1 イベントを探す";
	deepStrictEqual(
		await inEveryEngine(read),
		alike({ back: focused, jump: focused, fades: [] }),
	);
});

test("a click in the middle of a fade still opens the next page", async () => {
	const slow = "::view-transition-group(page) { animation-duration: 60s; }";
	const read = async (browser: Browser): Promise<unknown> => {
		const motion = { reducedMotion: "no-preference" } as const;
		await using page = await visitPage(browser, origin, motion);
		await page.addStyleTag({ content: slow });
		await page.click('header a[href="/about"]');
		const first = await arrival(page, "サイトについて | event");
		await page.click('header a[href="/coverage"]', { force: true });
		const second = await arrival(page, "収録範囲 | event");
		return [first.focused, second.focused];
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike(["h1 サイトについて", "h1 収録範囲"]),
	);
});

test("a step back to an unknown address shows its page in the same document", async () => {
	const read = async (browser: Browser): Promise<unknown> => {
		const address = new URL("/nowhere", origin).href;
		await using page = await visitPage(browser, address);
		await page.click("main a");
		const { focused } = await arrival(page, "イベントを探す | event");
		await page.goBack();
		const back = await arrival(page, "ページが見つかりません | event");
		return { focused, back };
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			focused: "h1 イベントを探す",
			back: {
				title: "ページが見つかりません | event",
				marked: [],
				focused: "h1 ページが見つかりません",
				scrolled: 0,
				kept: true,
			},
		}),
	);
});

const SCRIPT_OF_ABOUT = "**/about-*.js";

async function openFailure(page: Page): ReturnType<typeof arrival> {
	await page.route(SCRIPT_OF_ABOUT, (route) => route.abort());
	await page.press('header a[href="/about"]', "Enter");
	return await arrival(page, "ページを表示できませんでした | event");
}

test("a page whose script fails gives way to one for a failure in the same document", async () => {
	const sentence = 'document.querySelector("h1 + p")?.textContent';
	const read = async (browser: Browser): Promise<unknown> => {
		await using page = await visitPage(browser, origin);
		const arrived = await openFailure(page);
		return { ...arrived, sentence: await page.evaluate(sentence) };
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			title: "ページを表示できませんでした | event",
			marked: ["a サイトについて"],
			focused: "h1 ページを表示できませんでした",
			scrolled: 0,
			kept: true,
			sentence: "時間をおいて、もう一度読み込んでください。",
		}),
	);
});

test("the button of the page for a failure loads the same page again", async () => {
	const read = async (browser: Browser): Promise<unknown> => {
		await using page = await visitPage(browser, origin);
		await openFailure(page);
		await page.unroute(SCRIPT_OF_ABOUT);
		const name = { name: "再読み込み", exact: true };
		const button = page.getByRole("button", name);
		strictEqual(await button.count(), 1);
		match(
			await button.innerHTML(),
			/^<svg [^>]*aria-hidden="true"[^>]*><path d="M20 12C20\.0102 /,
		);
		await button.click();
		return await arrival(page, "サイトについて | event");
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			title: "サイトについて | event",
			marked: ["a サイトについて"],
			focused: "body",
			scrolled: 0,
			kept: false,
		}),
	);
});

test("the button of the page for a failure shows each state of the design", async () => {
	const reach = async (page: Page): Promise<void> => {
		await page.goto(origin);
		await arrival(page, "イベントを探す | event");
		await openFailure(page);
	};
	const rest = "paper text; accent border of 2px; accent surface";
	const states = {
		rest,
		focus: `${rest}; ${RING}`,
		hover: "paper text; ink border of 2px; paper rule of 2px; accent surface",
		pressed: "paper text; ink border of 2px; ink surface",
	};
	deepStrictEqual(
		await inEveryEngine((browser) => looks(browser, "main button", reach)),
		alike({ light: states, dark: states }),
	);
});

test("the button of the page for a failure fills a narrow column alone", async () => {
	const script = `(() => {
		const button = document.querySelector("main button");
		const { left, right, height } = button.getBoundingClientRect();
		const icon = button.querySelector("svg").getBoundingClientRect();
		return [left, icon.left, right, height].map(Math.round);
	})()`;
	const read = async (browser: Browser): Promise<unknown> => {
		await using page = await visitPage(browser, origin);
		await openFailure(page);
		const found: unknown[] = [];
		for (const width of [390, 750, 752, 1440]) {
			await page.setViewportSize({ width, height: 640 });
			found.push(await page.evaluate(script));
		}
		return found;
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike([
			[16, 134, 374, 48],
			[16, 314, 734, 48],
			[16, 40, 186, 48],
			[96, 120, 266, 48],
		]),
	);
});

test("no page cuts a part in a small window or with text at twice its size", async () => {
	const read = async (browser: Browser): Promise<unknown> => {
		const found: string[] = [];
		for (const path of ["/", "/coverage", "/about", "/nowhere"]) {
			const address = new URL(path, origin).href;
			await using page = await visitPage(browser, address);
			found.push(...(await cramped(page)));
		}
		await using page = await visitPage(browser, origin);
		await openFailure(page);
		return [...found, ...(await cramped(page))];
	};
	deepStrictEqual(await inEveryEngine(read), alike([]));
});

test("a title that needs two lines breaks between its phrases where the engine knows them", async () => {
	const script = `(() => {
		const text = [...document.querySelectorAll("h1, h2")].at(-1).firstChild;
		const top = (_, index) => {
			const range = document.createRange();
			range.setStart(text, index);
			range.setEnd(text, index + 1);
			return range.getBoundingClientRect().top;
		};
		const lines = Map.groupBy([...text.data], top);
		return [...lines.values()].map((line) => line.join(""));
	})()`;
	const read = async (browser: Browser, path: string): Promise<unknown> => {
		const viewport = { width: 320, height: 640 };
		await using page = await browser.newPage({ viewport });
		await page.goto(new URL(path, origin).href);
		return await page.evaluate(script);
	};
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			page: await read(browser, "/nowhere"),
			section: await read(browser, "/coverage"),
		})),
		byEngine((name) =>
			name === "chromium"
				? {
						page: ["ページが", "見つかりません"],
						section: ["収録していない", "イベント基盤"],
					}
				: {
						page: ["ページが見つかりませ", "ん"],
						section: ["収録していないイベント基", "盤"],
					},
		),
	);
});

test("the header puts the navigation below the name of the site or beside it", async () => {
	const widths = [390, 700, 960, 1440];
	const read = async (browser: Browser): Promise<unknown> => {
		const names = await places(browser, origin, "header > a", widths);
		const last = "header li:last-child a";
		const links = await places(browser, origin, last, widths);
		return {
			header: await places(browser, origin, "header", widths),
			name: names.map(([left, top]) => [left, top]),
			lastLink: links.map(([, ...edges]) => edges),
		};
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			header: [
				[0, 0, 390, 98],
				[0, 0, 700, 98],
				[0, 0, 960, 80],
				[0, 0, 1440, 80],
			],
			name: [
				[16, 0],
				[16, 0],
				[32, 16],
				[96, 16],
			],
			lastLink: [
				[48, 374, 96],
				[48, 374, 96],
				[16, 928, 64],
				[16, 1344, 64],
			],
		}),
	);
});

test("the icons of the navigation stand above their labels on a small phone", async () => {
	const widths = [320, 360, 375];
	const heights = async (
		browser: Browser,
		element: string,
	): Promise<unknown> => {
		const edges = await places(browser, origin, element, widths);
		return edges.map(([, top, , bottom]) => [top, bottom]);
	};
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			header: await heights(browser, "header"),
			icon: await heights(browser, "header li:last-child svg"),
			label: await heights(browser, "header li:last-child span"),
		})),
		alike({
			header: [
				[0, 121],
				[0, 121],
				[0, 98],
			],
			icon: [
				[56, 80],
				[56, 80],
				[60, 84],
			],
			label: [
				[84, 111],
				[84, 111],
				[58, 86],
			],
		}),
	);
});

test("the footer stacks its links on a phone and puts them in a row at the end", async () => {
	const widths = [390, 960, 1440];
	const read = async (browser: Browser): Promise<unknown> => {
		const footers = await places(browser, origin, "footer", widths);
		const lists = await places(browser, origin, "footer ul", widths);
		return {
			height: footers.map(([, top = 0, , bottom = 0]) => bottom - top),
			end: lists.map(([, , right]) => right),
		};
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({ height: [208, 112, 112], end: [374, 928, 1344] }),
	);
});

test("the parts of a page without sections stand 16 px apart", async () => {
	const address = new URL("/nowhere", origin).href;
	const parts = "h1, main p, main a";
	deepStrictEqual(
		await inEveryEngine((browser) =>
			gaps(browser, address, parts, [390, 1440]),
		),
		alike([
			[16, 16],
			[16, 16],
		]),
	);
});

test("the sections of a page stand below its title or beside it", async () => {
	const address = new URL("/about", origin).href;
	const widths = [390, 960, 1200, 1440, 1920];
	const read = async (browser: Browser): Promise<unknown> => {
		const titles = await places(browser, address, "h1", widths);
		const sections = await places(browser, address, "section", widths);
		return {
			title: titles.map((edges) => edges.slice(0, 3)),
			firstSection: sections.map((edges) => edges.slice(0, 3)),
			gaps: await gaps(browser, address, "section", [390, 1440]),
		};
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			title: [
				[16, 114, 374],
				[32, 128, 312],
				[64, 128, 344],
				[96, 128, 376],
				[336, 128, 616],
			],
			firstSection: [
				[16, 182, 374],
				[344, 128, 928],
				[392, 128, 1136],
				[440, 128, 1344],
				[680, 128, 1584],
			],
			gaps: [
				[48, 48, 48],
				[64, 64, 64],
			],
		}),
	);
});

test("the page about the coverage lists its platforms in a row on a wide window", async () => {
	const address = new URL("/coverage", origin).href;
	const widths = [390, 1440];
	const read = async (browser: Browser): Promise<unknown> => {
		const sections = await places(browser, address, "section", [1440]);
		return {
			sentences: await gaps(browser, address, "h1, h1 + p", widths),
			section: sections.map((edges) => edges.slice(0, 3)),
			platforms: await gaps(browser, address, "main li", widths),
		};
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			sentences: [[16], [16]],
			section: [[440, 128, 1344]],
			platforms: [
				[0, 0, 0],
				[-48, -48, -48],
			],
		}),
	);
});

test("a rule and the title of a section stand close to its text", async () => {
	const address = new URL("/about", origin).href;
	const widths = [390, 1440];
	const read = async (browser: Browser): Promise<unknown> => {
		const visit = (page: Page): Promise<unknown> => page.goto(address);
		const { light, dark } = await looks(browser, "h2", visit);
		const titles = await places(browser, address, "h2", widths);
		return {
			looks: [light.rest, dark.rest],
			heights: titles.map(([, top = 0, , bottom = 0]) => bottom - top),
			gaps: await gaps(browser, address, "h2, h2 + p", widths),
		};
	};
	const ruled = "ink text; ink border of 2px 0px 0px";
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			looks: [ruled, ruled],
			heights: [52, 52],
			gaps: [
				[8, 48, 8, 48, 8, 48, 8],
				[8, 64, 8, 64, 8, 64, 8],
			],
		}),
	);
});

test("no paragraph grows wider than the measure for reading", async () => {
	const edges = async (browser: Browser, path: string): Promise<unknown> => {
		const address = new URL(path, origin).href;
		const found = await places(browser, address, "main p", [390, 1440]);
		return found.map(([left, , right]) => [left, right]);
	};
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			events: await edges(browser, "/"),
			about: await edges(browser, "/about"),
		})),
		alike({
			events: [
				[16, 374],
				[96, 816],
			],
			about: [
				[16, 374],
				[440, 1160],
			],
		}),
	);
});

async function layout(browser: Browser, width: number): Promise<unknown> {
	await using page = await browser.newPage({
		viewport: { width, height: 640 },
	});
	await page.goto(origin);
	return await page.evaluate(`({
		title: getComputedStyle(document.querySelector("h1")).fontSize,
		fits: document.documentElement.scrollWidth <= innerWidth,
	})`);
}

test("the first page fits a narrow screen and enlarges its title on a wide one", async () => {
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			narrow: await layout(browser, 320),
			wide: await layout(browser, 1440),
		})),
		alike({
			narrow: { title: "28px", fits: true },
			wide: { title: "36px", fits: true },
		}),
	);
});

test("each page has no further finding in a baseline browser", async () => {
	const visit = (browser: Browser, path: string): Promise<unknown> =>
		findings(baselineBrowser(browser), new URL(path, origin).href);
	deepStrictEqual(
		await inEveryEngine(async (browser) => ({
			events: await visit(browser, "/"),
			coverage: await visit(browser, "/coverage"),
			about: await visit(browser, "/about"),
			unknown: await visit(browser, "/nowhere"),
		})),
		byEngine((name) => {
			const errors = name === "firefox" ? [] : [STATUS_REPORT];
			const unknown = { ...CLEAN, errors };
			return { events: CLEAN, coverage: CLEAN, about: CLEAN, unknown };
		}),
	);
});

test("each link opens its page in a baseline browser", async () => {
	const read = async (browser: Browser): Promise<unknown> => {
		const address = new URL("/nowhere", origin).href;
		await using page = await visitPage(baselineBrowser(browser), address);
		const { foreign, errors } = await watch(page.context(), origin);
		await page.click("main a");
		const events = await arrival(page, "イベントを探す | event");
		await page.goBack();
		const unknown = await arrival(page, "ページが見つかりません | event");
		await page.click('header a[href="/coverage"]');
		const coverage = await arrival(page, "収録範囲 | event");
		await page.click('footer a[href="/about"]');
		const about = await arrival(page, "サイトについて | event");
		const opened = [events, unknown, coverage, about];
		const pages = opened.map(({ focused, kept }) => [focused, kept]);
		return { foreign, errors, pages };
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			foreign: [],
			errors: [],
			pages: [
				["h1 イベントを探す", true],
				["h1 ページが見つかりません", true],
				["h1 収録範囲", true],
				["h1 サイトについて", true],
			],
		}),
	);
});

test("the page for a failure leads on in a baseline browser", async () => {
	const read = async (browser: Browser): Promise<unknown> => {
		await using page = await visitPage(baselineBrowser(browser), origin);
		const failure = await openFailure(page);
		await page.unroute(SCRIPT_OF_ABOUT);
		await page.click("main button");
		const { title, kept } = await arrival(page, "サイトについて | event");
		return { failure: failure.focused, title, kept };
	};
	deepStrictEqual(
		await inEveryEngine(read),
		alike({
			failure: "h1 ページを表示できませんでした",
			title: "サイトについて | event",
			kept: false,
		}),
	);
});

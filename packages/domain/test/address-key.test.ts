import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, property } from "fast-check";
import * as domain from "../src/index.ts";
import { serializedAddresses } from "./arbitrary-address.ts";

const TRACKING = [
	"utm_source utm_medium utm_campaign utm_term utm_content utm_id",
	"gclid dclid gbraid wbraid fbclid msclkid yclid twclid igshid",
	"mc_cid mc_eid _ga _gl",
].flatMap((line) => line.split(" "));

function keyOf(text: string): string {
	const made = domain.webAddress(text);
	ok(made.ok, text);
	return domain.addressKey(made.value);
}

test("addressKey keeps the parts that can name another page", () => {
	ok("addressKey" in domain);
	const texts = [
		"https://market.example/",
		"https://www.market.example/",
		"https://market.example:8443/",
		"https://market.example/Winter/2027",
		"https://market.example/Winter/2027/",
		"https://market.example/?b=2&a=1",
		"https://market.example/?a=1&b=2&a=1",
	];
	for (const text of texts) {
		strictEqual(keyOf(text), text);
	}
});

test("addressKey drops a fragment unless a slash or an exclamation mark starts it", () => {
	ok("addressKey" in domain);
	for (const page of ["https://market.example/", "https://a.b/c?d=1"]) {
		for (const route of ["#/", "#!", "#/events/1", "#!/events", "#/a#b"]) {
			strictEqual(keyOf(page + route), page + route);
		}
		const places = ["#", "#map", "#a/b", "#a!", "#a#/b", "##/b", "#?/"];
		for (const place of [...places, "#%2Fa", "#%21a"]) {
			strictEqual(keyOf(page + place), page);
		}
	}
});

test("addressKey decodes the escapes of letters, digits, and four signs alone", () => {
	ok("addressKey" in domain);
	const letters = "abcdefghijklmnopqrstuvwxyz";
	const decoded = `${letters}${letters.toUpperCase()}0123456789-._~`;
	const inEachPart = (shown: string): string =>
		`https://market.example/a${shown}?b${shown}=${shown}#/${shown}`;
	for (let byte = 0; byte < 256; byte += 1) {
		const sign = String.fromCharCode(byte);
		const escaped = `%${byte.toString(16).padStart(2, "0")}`;
		const capital = escaped.toUpperCase();
		const key = inEachPart(decoded.includes(sign) ? sign : capital);
		strictEqual(keyOf(inEachPart(escaped)), key);
		strictEqual(keyOf(inEachPart(capital)), key);
	}
	strictEqual(keyOf("https://a.b/%61%2Db%eF%Ef"), "https://a.b/a-b%EF%EF");
	strictEqual(keyOf("https://a.b/%25%34%31"), "https://a.b/%2541");
	strictEqual(keyOf("https://a.b/%2541"), "https://a.b/%2541");
});

test("addressKey drops every tracking parameter with each form of its value", () => {
	ok("addressKey" in domain);
	strictEqual(TRACKING.length, 19);
	for (const name of TRACKING) {
		for (const member of [name, `${name}=`, `${name}=ab`, `${name}=a=b`]) {
			strictEqual(keyOf(`https://a.b/?${member}`), "https://a.b/");
			const text = `https://a.b/?c=1&${member}&d=2`;
			strictEqual(keyOf(text), "https://a.b/?c=1&d=2");
		}
	}
});

test("addressKey keeps a parameter whose name is no tracking parameter", () => {
	ok("addressKey" in domain);
	for (const name of TRACKING) {
		const shorter = [name.slice(1), name.slice(0, -1)];
		const longer = [`${name}s`, `a${name}`, `a=${name}`, `=${name}`];
		for (const member of [...shorter, ...longer, name.toUpperCase()]) {
			const text = `https://a.b/?${member}`;
			strictEqual(keyOf(text), text);
		}
	}
});

test("addressKey drops the empty members of a query and a lone question mark", () => {
	ok("addressKey" in domain);
	const keys = [
		["?", ""],
		["?&", ""],
		["?_ga=1&&_gl=2", ""],
		["?&a=1", "?a=1"],
		["?a=1&", "?a=1"],
		["?a=1&&b=2", "?a=1&b=2"],
		["?=", "?="],
		["?a=", "?a="],
		["??&a?", "??&a?"],
		["?#/a", "#/a"],
		["?_ga=1#/a?_ga=1", "#/a?_ga=1"],
	];
	for (const [rest, key] of keys) {
		strictEqual(keyOf(`https://a.b/c${rest}`), `https://a.b/c${key}`);
	}
});

test("addressKey compares the name of a parameter after it decodes the name", () => {
	ok("addressKey" in domain);
	strictEqual(keyOf("https://a.b/?utm%5Fsource=c"), "https://a.b/");
	strictEqual(keyOf("https://a.b/?%67%63%6c%69%64&c=1"), "https://a.b/?c=1");
	for (const member of ["_ga%3D1", "_ga%26=1", "c=1%26_ga=1", "%20_ga"]) {
		strictEqual(keyOf(`https://a.b/?${member}`), `https://a.b/?${member}`);
	}
});

test("addressKey returns an accepted address that is its own key", async () => {
	ok("addressKey" in domain);
	const check = (text: string): void => {
		if (domain.webAddress(text).ok) {
			const key = keyOf(text);
			strictEqual(keyOf(key), key);
		}
	};
	await assert(property(serializedAddresses, check));
});

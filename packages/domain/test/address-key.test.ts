import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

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

import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const WORDS = [LETTERS, LETTERS.toUpperCase(), "0123456789"];

function accepts(text: string): void {
	deepStrictEqual(domain.webAddress(text), { ok: true, value: text });
}

function refuses(text: string, reason: domain.WebAddressRefusal): void {
	const refused = { ok: false, reason };
	deepStrictEqual(domain.webAddress(text), refused, JSON.stringify(text));
}

test("webAddress accepts at most 2,000 characters", () => {
	ok("webAddress" in domain);
	const longest = "https://market.example/".padEnd(2000, "/");
	accepts(longest);
	refuses(`${longest}/`, "too-long");
});

test("webAddress refuses a character that is no printable ASCII", () => {
	ok("webAddress" in domain);
	const controls = ["\u0000", "\t", "\n", "\u001F", "\u007F", "\u0080"];
	for (const sign of [...controls, "é", "市", "\uD800", "\u{1F3EE}"]) {
		refuses(sign, "forbidden-character");
		refuses(`https://market.example/a${sign}b`, "forbidden-character");
	}
});

test("webAddress accepts the https address of a domain name", () => {
	ok("webAddress" in domain);
	const hosts = ["www.winter-market.example", "a.b", "2027.example"];
	for (const host of [...hosts, "a--b.example", "xn--a.xn--r8jz45g"]) {
		accepts(`https://${host}/`);
	}
});

test("webAddress refuses another scheme", () => {
	ok("webAddress" in domain);
	const starts = ["", "//", "http://", "HTTPS://", "https:/", " https://"];
	for (const start of starts) {
		refuses(`${start}market.example/`, "not-https");
	}
});

test("webAddress refuses a user name and a password before the host", () => {
	ok("webAddress" in domain);
	for (const user of ["user", "user:word", "", ":", ":word", "a@b", "%40"]) {
		refuses(`https://${user}@market.example/`, "credentials");
	}
	for (const place of ["/@a", "/user:word@a", "/?a=@b", "/#@b"]) {
		accepts(`https://market.example${place}`);
	}
});

test("webAddress refuses a host that is no domain name", () => {
	ok("webAddress" in domain);
	const labels = ["", "localhost", ".example", "a..example", "a.example."];
	const edges = ["-a.example", "a-.example", "a.-example", "a.example-"];
	const signs = ["A.example", "a_b.example", "a b.example", "%61.example"];
	const numbers = ["127.0.0.1", "[::1]", "market.0x1", "market.1b"];
	for (const host of [...labels, ...edges, ...signs, ...numbers]) {
		refuses(`https://${host}/`, "malformed-host");
	}
});

test("webAddress accepts labels of 63 characters and hosts of 253", () => {
	ok("webAddress" in domain);
	const label = "a".repeat(63);
	const labels = `${label}.`.repeat(3);
	const longest = `${labels}${"b".repeat(61)}`;
	for (const host of [`${label}.example`, `market.${label}`, longest]) {
		accepts(`https://${host}/`);
	}
	for (const host of [`a${label}.example`, `market.a${label}`, `${longest}b`]) {
		refuses(`https://${host}/`, "malformed-host");
	}
});

test("webAddress accepts a port up to 65535 that is not the default", () => {
	ok("webAddress" in domain);
	for (const port of ["1", "9", "10", "442", "444", "8099", "65535"]) {
		accepts(`https://market.example:${port}/`);
	}
	const numbers = ["0", "01", "0443", "443", "65536", "100000", "9e9"];
	const others = ["", "1e3", "1.5", "-1", "+1", " 1", "1 ", "a", "1:1"];
	for (const port of [...numbers, ...others, "9".repeat(400)]) {
		refuses(`https://market.example:${port}/`, "malformed-port");
	}
});

test("webAddress refuses an address without a path", () => {
	ok("webAddress" in domain);
	refuses("https://market.example", "missing-path");
	refuses("https://market.example?a", "missing-path");
	refuses("https://market.example#a", "missing-path");
});

test("webAddress accepts the path characters that a serializer keeps", () => {
	ok("webAddress" in domain);
	for (const path of [...WORDS, "!$&'()*+,-:;=@[]_|~", "/a//"]) {
		accepts(`https://market.example/${path}`);
	}
});

test("webAddress refuses the path characters that a serializer changes", () => {
	ok("webAddress" in domain);
	for (const sign of ' "<>\\^`{}') {
		refuses(`https://market.example/a${sign}b`, "forbidden-path-character");
	}
});

test("webAddress refuses a path segment of one or two dots", () => {
	ok("webAddress" in domain);
	const places = (segment: string): string[] =>
		[segment, `${segment}/`, `a/${segment}/b`].map(
			(path) => `https://market.example/${path}`,
		);
	const kept = ["...", ".a", "a.", "..a", "a..", ".a.", "index.html"];
	const escaped = ["%2e%2E.", "%2ea", "a%2E", "%2f"];
	for (const text of [...kept, ...escaped].flatMap(places)) {
		accepts(text);
	}
	const dots = [".", "..", "%2e", "%2E", ".%2e", "%2E.", "%2e%2E"];
	for (const text of dots.flatMap(places)) {
		refuses(text, "dot-segment");
	}
});

test("webAddress accepts a percent sign before two hex digits alone", () => {
	ok("webAddress" in domain);
	for (const digits of ["00", "99", "aa", "ff", "AA", "FF", "0f", "F0"]) {
		accepts(`https://market.example/%${digits}/%${digits}`);
	}
	const beside = Array.from("/:@G`g%", (sign) => [`%${sign}0`, `%0${sign}`]);
	for (const broken of [...beside.flat(), "%", "%4", "%4/1", "%41%"]) {
		refuses(`https://market.example/${broken}`, "malformed-escape");
	}
});

test("webAddress accepts the query characters that a serializer keeps", () => {
	ok("webAddress" in domain);
	const signs = "!$%25&()*+,-./:;=?@[\\]^_`{|}~";
	for (const query of ["", ...WORDS, signs, "a=1&b=2", "?a", "/../", "/."]) {
		accepts(`https://market.example/a?${query}`);
	}
});

test("webAddress refuses the query characters that a serializer escapes", () => {
	ok("webAddress" in domain);
	for (const sign of " \"'<>") {
		refuses(`https://market.example/?a${sign}b`, "forbidden-query-character");
	}
});

test("webAddress accepts the fragment characters that a serializer keeps", () => {
	ok("webAddress" in domain);
	const signs = "!#$%25&'()*+,-./:;=?@[\\]^_{|}~";
	for (const fragment of ["", ...WORDS, signs, "#a", "?a=1", "/../"]) {
		accepts(`https://market.example/#${fragment}`);
		accepts(`https://market.example/a?b=1#${fragment}`);
	}
});

test("webAddress refuses the fragment characters that a serializer escapes", () => {
	ok("webAddress" in domain);
	for (const sign of ' "<>`') {
		const text = `https://market.example/#a${sign}b`;
		refuses(text, "forbidden-fragment-character");
	}
});

test("webAddress names the first reason in its stated order", () => {
	ok("webAddress" in domain);
	const refused: [string, domain.WebAddressRefusal][] = [
		[`${"a".repeat(2000)}é`, "too-long"],
		["https://market.example/é%", "forbidden-character"],
		["http://market.example/%", "malformed-escape"],
		["http://user@market.example/", "not-https"],
		["https://user@localhost/", "credentials"],
		["https://localhost:0/", "malformed-host"],
		["https://market.example:0", "malformed-port"],
		["https://market.example:0/^", "malformed-port"],
		["https://market.example?'", "missing-path"],
		["https://market.example#`", "missing-path"],
		["https://market.example/../^", "forbidden-path-character"],
		["https://market.example/..?'", "dot-segment"],
		["https://market.example/?'#`", "forbidden-query-character"],
	];
	for (const [text, reason] of refused) {
		refuses(text, reason);
	}
});

import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { array, assert, constantFrom, property } from "fast-check";
import * as domain from "../src/index.ts";
import { serializedAddresses } from "./arbitrary-address.ts";
import { brokenSentences, SENTENCES } from "./serialized-address.ts";

const LABEL = "a".repeat(63);

const REFUSED: Readonly<
	Record<string, readonly [domain.WebAddressRefusal, ...string[]]>
> = {
	"The scheme is https.": ["not-https", "http://market.example/"],
	"No credentials stand in an address.": [
		"credentials",
		"https://user@market.example/",
		"https://:word@market.example/",
	],
	"A host has at least two labels.": ["malformed-host", "https://localhost/"],
	"A label has letters, digits, and hyphens alone.": [
		"malformed-host",
		"https://a_b.example/",
	],
	"A label has 1 to 63 characters.": [
		"malformed-host",
		"https://market..example/",
		`https://a${LABEL}.example/`,
	],
	"No hyphen starts or ends a label.": [
		"malformed-host",
		"https://-a.example/",
		"https://a-.example/",
	],
	"A host has at most 253 characters.": [
		"malformed-host",
		`https://${`${LABEL}.`.repeat(3)}${"b".repeat(62)}/`,
	],
	"The last label starts with a letter.": [
		"malformed-host",
		"https://market.1b/",
		"https://127.0.0.1/",
	],
	"No dot ends a host.": ["malformed-host", "https://market.example./"],
	"A port is at least 1.": ["malformed-port", "https://market.example:0/"],
	"A percent sign starts an escape of two hex digits.": [
		"malformed-escape",
		"https://market.example/%",
		"https://market.example/?a%4",
		"https://market.example/#%zz",
	],
	"An address has at most 2,000 characters.": [
		"too-long",
		"https://market.example/".padEnd(2001, "a"),
	],
};

test("webAddress refuses what the URL class keeps for each of these sentences", () => {
	ok("webAddress" in domain);
	deepStrictEqual(Object.keys(REFUSED), Object.keys(SENTENCES));
	for (const [rule, [reason, ...texts]] of Object.entries(REFUSED)) {
		for (const text of texts) {
			deepStrictEqual(brokenSentences(text), [rule], text);
			deepStrictEqual(domain.webAddress(text), { ok: false, reason }, text);
		}
	}
});

test("webAddress accepts exactly what the URL class keeps and no sentence refuses", async () => {
	ok("webAddress" in domain);
	const hosts = ["market", ".example", "x", "0", "-", ".", ":", "443", "@"];
	const signs = ["/", "?", "#", "%", "%2e", " ", "'", "`", "^", "\\", "é"];
	const pieces = array(constantFrom(...hosts, ...signs), { maxLength: 12 });
	const check = (rest: readonly string[]): void => {
		const text = `https://market.example${rest.join("")}`;
		const known = brokenSentences(text)?.length === 0;
		strictEqual(domain.webAddress(text).ok, known);
	};
	await assert(property(pieces, check));
});

test("webAddress accepts each short address that the URL class builds", async () => {
	ok("webAddress" in domain);
	const check = (text: string): void => {
		strictEqual(domain.webAddress(text).ok, text.length <= 2000);
	};
	await assert(property(serializedAddresses, check));
});

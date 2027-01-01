import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { acceptedLikeTheClass } from "./class-agreement.ts";

const SIGNS = ["a", "0", "-", ".", "x"];

function words(length: number): string[] {
	return length === 0
		? [""]
		: words(length - 1).flatMap((word) => SIGNS.map((sign) => word + sign));
}

test("webAddress agrees with the URL class on every host of up to seven signs", () => {
	ok("webAddress" in domain);
	const hosts = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(words);
	strictEqual(hosts.length, 97_656);
	const texts = hosts.map((host) => `https://${host}/`);
	strictEqual(acceptedLikeTheClass(texts), 7512);
});

test("webAddress agrees with the URL class on every port up to 70,000", () => {
	ok("webAddress" in domain);
	const ports = Array.from({ length: 70_001 }, (_, port) => String(port));
	const padded = ports.slice(0, 1000).map((port) => `0${port}`);
	const texts = [...ports, ...padded].map((port) => `https://a.b:${port}/`);
	strictEqual(acceptedLikeTheClass(texts), 65_534);
});

import { match, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const domain = fileURLToPath(new URL("../src/index.ts", import.meta.url));
const base = fileURLToPath(
	new URL("../../../tsconfig.base.json", import.meta.url),
);
const config = {
	extends: base,
	compilerOptions: {
		composite: false,
		emitDeclarationOnly: false,
		noEmit: true,
		rootDir: "/",
	},
	files: ["copy.ts"],
};

function check(lines: readonly string[]): string {
	const project = mkdtempSync(join(tmpdir(), "branded-copy-"));
	try {
		writeFileSync(join(project, "tsconfig.json"), JSON.stringify(config));
		writeFileSync(join(project, "copy.ts"), lines.join("\n"));
		const run = spawnSync("tsc", ["--project", project], { encoding: "utf8" });
		return `${run.status} ${run.stdout}${run.stderr}`;
	} finally {
		rmSync(project, { recursive: true });
	}
}

test("the type check refuses a changed copy of an occurrence as an occurrence", () => {
	const result = check([
		`import type { MinuteOfDay, Occurrence } from ${JSON.stringify(domain)};`,
		"export function until(held: Occurrence, end: MinuteOfDay): Occurrence {",
		"\treturn { ...held, end };",
		"}",
	]);
	match(result, /^2 .*copy\.ts\(3,2\): error TS2(322|741)/s);
});

test("the type check accepts a changed copy that goes through the constructor", () => {
	const result = check([
		`import { type Occurrence, occurrence } from ${JSON.stringify(domain)};`,
		"export function open(held: Occurrence): Occurrence | undefined {",
		"\tconst made = occurrence({ ...held, end: undefined });",
		"\treturn made.ok ? made.value : undefined;",
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check accepts a span whose closures are not stated", () => {
	const result = check([
		`import type { Span } from ${JSON.stringify(domain)};`,
		"export function unstated(span: Span): Span {",
		"\treturn { ...span, closedDays: undefined };",
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses to compare the key of an address with an address", () => {
	const result = check([
		`import type { AddressKey, WebAddress } from ${JSON.stringify(domain)};`,
		"export function same(key: AddressKey, address: WebAddress): boolean {",
		"\treturn key === address;",
		"}",
	]);
	match(result, /^2 .*copy\.ts\(3,9\): error TS2367/s);
});

test("the type check accepts a comparison of the keys of two addresses", () => {
	const result = check([
		`import type { AddressKey } from ${JSON.stringify(domain)};`,
		"export function same(left: AddressKey, right: AddressKey): boolean {",
		"\treturn left === right;",
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses plain fields as a day with its own hours", () => {
	const result = check([
		`import type { DayHoursFields, Span } from ${JSON.stringify(domain)};`,
		"export function put(span: Span, fields: DayHoursFields): Span {",
		"\treturn { ...span, specialHours: [fields] };",
		"}",
	]);
	match(result, /^2 .*copy\.ts\(3,35\): error TS2322/s);
});

test("the type check accepts an event at a venue and an online event", () => {
	const result = check([
		`import type { Attendance, Venue } from ${JSON.stringify(domain)};`,
		"export function each(venue: Venue): Attendance[] {",
		'\tconst visited = ["onsite", "mixed"] as const;',
		'\treturn [...visited.map((mode) => ({ mode, venue })), { mode: "online" }];',
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses a visit without a venue and an online event with one", () => {
	const result = check([
		`import type { Attendance, Venue } from ${JSON.stringify(domain)};`,
		'export const onsite: Attendance = { mode: "onsite" };',
		'export const mixed: Attendance = { mode: "mixed", venue: undefined };',
		"export function online(venue: Venue): Attendance {",
		'\treturn { mode: "online", venue };',
		"}",
	]);
	match(result, /^2 .*\(2,14\): error.*\(3,51\): error.*\(5,27\): error/s);
});

test("the type check accepts a written and a licensed description", () => {
	const result = check([
		`import type { Description, Line } from ${JSON.stringify(domain)};`,
		"export function each(text: Line): Description[] {",
		'\treturn [{ origin: "written", text }, { origin: "licensed", text }];',
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses a description of plain text or without its origin", () => {
	const result = check([
		`import type { Description, Line } from ${JSON.stringify(domain)};`,
		'export const plain: Description = { origin: "written", text: "星の市" };',
		"export function bare(text: Line): Description {",
		"\treturn { text };",
		"}",
	]);
	match(result, /^2 .*\(2,56\): error.*\(4,2\): error/s);
});

test("the type check accepts an image reference under each basis", () => {
	const result = check([
		`import type { ImageReference, Licence, Line, Permission, WebAddress } from ${JSON.stringify(domain)};`,
		"export function each(address: WebAddress, credit: Line, held: Permission): ImageReference[] {",
		'\tconst licence: Licence = { kind: "licence", name: credit, terms: address };',
		'\tconst bases = [licence, held, { kind: "searchPreview" }] as const;',
		"\treturn bases.map((basis) => ({ address, credit, basis }));",
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses an image reference or a licence with a missing part", () => {
	const result = check([
		`import type { ImageReference, Licence, Line, WebAddress } from ${JSON.stringify(domain)};`,
		"export function each(address: WebAddress, credit: Line): unknown[] {",
		'\tconst basis = { kind: "searchPreview" } as const;',
		"\tconst noAddress: ImageReference = { credit, basis };",
		"\tconst noCredit: ImageReference = { address, basis };",
		"\tconst noBasis: ImageReference = { address, credit };",
		'\tconst noName: Licence = { kind: "licence", terms: address };',
		'\tconst noTerms: Licence = { kind: "licence", name: credit };',
		"\treturn [noAddress, noCredit, noBasis, noName, noTerms];",
		"}",
	]);
	const lines = [...result.matchAll(/\((\d+),\d+\): error/g)];
	strictEqual(lines.map((found) => found[1]).join(" "), "4 5 6 7 8");
});

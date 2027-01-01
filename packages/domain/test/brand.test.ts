import { deepStrictEqual, match, strictEqual } from "node:assert/strict";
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

test("the type check finds a prefecture in every path of an area", () => {
	const result = check([
		`import { type Area, type AreaTable, areaPath, type Line } from ${JSON.stringify(domain)};`,
		"export function prefecture(area: Area, table: AreaTable): Line | undefined {",
		"\tconst path = areaPath(area, table);",
		"\treturn path === undefined ? undefined : path[0].name;",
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

const CHECKED_FACTS: [plain: string, checked: string][] = [
	["string", "Area"],
	["string", "Reading"],
	["number", "Yen"],
	["readonly d.Line[]", "Names<d.Line>"],
	["d.VenueFields", "Venue"],
	["d.ChargeFields", "Charge"],
	["d.PriceFields", "Price"],
	["d.BookingFields", "Booking"],
	["readonly [d.Category, ...d.Category[]]", "Categories"],
	["{ kind: 'permission'; uses: readonly d.ImageUse[] }", "Permission"],
	["readonly [d.Source, ...d.Source[]]", "Sources"],
	["readonly d.NamedArea[]", "AreaTable"],
];

test("the type check refuses a plain value as each checked fact", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		...CHECKED_FACTS.map(
			([plain, checked], place) =>
				`export const f${place} = (held: ${plain}): d.${checked} => held;`,
		),
		"export const copy = (held: d.Venue): d.Venue => ({ ...held });",
	]);
	const lines = [...result.matchAll(/\((\d+),\d+\): error/g)];
	const found = lines.map((line) => line[1]).join(" ");
	strictEqual(found, "2 3 4 5 6 7 8 9 10 11 12 13 14");
});

test("the type check accepts each checked fact as its plain value", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		...CHECKED_FACTS.map(
			([plain, checked], place) =>
				`export const f${place} = (held: d.${checked}): ${plain} => held;`,
		),
	]);
	strictEqual(result, "0 ");
});

function withoutError(functions: readonly string[], code: string): string[] {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		...functions.map((text, place) => `export const f${place} = ${text};`),
	]);
	const errors = [...result.matchAll(/\((\d+),\d+\): error (TS\d+)/g)];
	const refused = errors.filter((found) => found[2] === code);
	const lines = refused.map((found) => Number(found[1]));
	return functions.filter((_, place) => !lines.includes(place + 2));
}

const EXCLUDED_FACTS = [
	"(days: d.BookingDays): d.BookingFields => ({ rule: 'optional', days, note: undefined })",
	"(days: d.BookingDays): d.BookingFields => ({ rule: 'notNeeded', days, note: undefined })",
	"(listed: d.DayNumber[]): d.BookingDays => ({ kind: 'every', listed })",
	"(listed: d.DayNumber[]): d.BookingDays => ({ kind: 'unnamed', listed })",
	"(charges: d.Charge[]): d.PriceFields => ({ kind: 'free', charges })",
	"(amount: d.Yen): d.PriceSummary => ({ kind: 'paid', amount })",
	"(name: d.Line): d.DisplayBasis => ({ kind: 'facts', name })",
	"(uses: d.ImageUse[]): d.ImageBasis => ({ kind: 'searchPreview', uses })",
];

test("the type check accepts days beside a required and an offered booking", () => {
	const result = check([
		`import type { BookingDays, BookingFields } from ${JSON.stringify(domain)};`,
		"export function each(days: BookingDays): BookingFields[] {",
		'\tconst rules = ["required", "offered"] as const;',
		"\treturn rules.map((rule) => ({ rule, days, note: undefined }));",
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses a fact beside a rule or a kind without it", () => {
	deepStrictEqual(withoutError(EXCLUDED_FACTS, "TS2353"), []);
});

const PARTS: [fact: string, part: string, ...refused: string[]][] = [
	["d.VenueFields", "name", "string", "undefined"],
	["d.VenueFields", "space", "string"],
	["d.VenueFields", "address", "string"],
	["d.VenueFields", "area", "string", "undefined"],
	["d.VenueFields", "aliases", "string[]", "undefined"],
	["d.ChargeFields", "label", "string"],
	["d.ChargeFields", "amount", "number"],
	["d.ChargeFields", "advance", "{ lastDay: number }"],
	["d.AdvanceSale", "lastDay", "number"],
	["Extract<d.PriceFields, { charges: {} }>", "charges", "d.ChargeFields[]"],
	["Extract<d.PriceFields, { charges: {} }>", "charges", "undefined"],
	["Extract<d.PriceSummary, { amount: {} }>", "amount", "number", "undefined"],
	["Extract<d.BookingFields, { days: {} }>", "days", "string", "undefined"],
	["Extract<d.BookingFields, { days: {} }>", "note", "string"],
	["Exclude<d.BookingFields, { days: {} }>", "note", "string"],
	["Extract<d.BookingDays, { listed: {} }>", "listed", "number[]", "undefined"],
	["d.Description", "origin", "string", "undefined"],
	["d.Description", "text", "string", "undefined"],
	["d.Licence", "name", "string", "undefined"],
	["d.Licence", "terms", "string", "undefined"],
	["d.ImageReference", "address", "string", "undefined"],
	["d.ImageReference", "credit", "string", "undefined"],
	["d.ImageReference", "basis", "{ kind: string }", "undefined"],
	["d.Source", "id", "string", "undefined"],
	["d.Source", "key", "string", "undefined"],
	["d.Source", "address", "string", "undefined"],
	["d.Source", "basis", "{ kind: string }", "undefined"],
	["d.Source", "attribution", "string", "undefined"],
	["d.Source", "processed", "string", "undefined"],
	["d.Source", "checkedAt", "number"],
	["d.NamedArea", "area", "string", "undefined"],
	["d.NamedArea", "name", "string", "undefined"],
];

const COMPARED_AREAS = [
	"(held: string): Parameters<typeof d.contains>[0] => held",
	"(held: string): Parameters<typeof d.contains>[1] => held",
	"(held: ReadonlyMap<string, d.Area>): Parameters<typeof d.contains>[2] => held",
	"(held: ReadonlyMap<d.Area, string>): Parameters<typeof d.contains>[2] => held",
	"(held: string): Parameters<typeof d.areaPath>[0] => held",
	"(held: d.NamedArea[]): Parameters<typeof d.areaPath>[1] => held",
];

test("the type check refuses a plain value in the place of a checked one", () => {
	const parts = PARTS.flatMap(([fact, part, ...refused]) =>
		refused.map((plain) => `(held: ${plain}): ${fact}["${part}"] => held`),
	);
	const functions = [...parts, ...COMPARED_AREAS];
	deepStrictEqual(withoutError(functions, "TS2322"), []);
});

test("the type check refuses a fact without one of its parts", () => {
	const functions = PARTS.map(
		([fact, part]) => `(held: Omit<${fact}, "${part}">): ${fact} => held`,
	);
	deepStrictEqual(withoutError(functions, "TS2741"), []);
});

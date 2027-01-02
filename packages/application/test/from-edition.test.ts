import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { instant, type Result } from "@event/domain";
import * as application from "../src/index.ts";
import { known } from "./checked.ts";
import { contentOf, editionOf } from "./editions.ts";

type Kind = application.CatalogFailure["kind"];

interface Attempt {
	readonly edition?: Kind;
	readonly use?: Kind;
}

function answer<Value>(
	value: Value,
	kind: Kind | undefined,
	file: string,
): Result<Value, application.CatalogFailure> {
	return kind === undefined
		? { ok: true, value }
		: { ok: false, reason: { kind, file, cause: undefined } };
}

async function courseOf(...attempts: readonly Attempt[]): Promise<string> {
	const wanted: string[] = [];
	const catalog: application.Catalog = {
		edition: async (which) => {
			const kind = attempts[wanted.length]?.edition;
			wanted.push(which);
			const publishedAt = known(instant(wanted.length));
			const edition = { ...editionOf(contentOf([])), publishedAt };
			return answer(edition, kind, `edition ${wanted.length}`);
		},
	};
	const made = await application.fromEdition(
		catalog,
		async ({ publishedAt: place }) =>
			answer(`value ${place}`, attempts[place - 1]?.use, `use ${place}`),
	);
	const { kind, file } = made.ok ? { kind: made.value, file: "" } : made.reason;
	return [`${wanted.join(", ")}:`, kind, file].join(" ").trim();
}

test("fromEdition starts over once for a missing file and for no other failure", async () => {
	ok("fromEdition" in application);
	const missing: Kind = "file-missing";
	const gone: Kind = "unreachable";
	const courses: readonly (readonly [Attempt[], string])[] = [
		[[], "kept: value 1"],
		[[{ use: missing }], "kept, newest: value 2"],
		[[{ edition: missing }], "kept, newest: value 2"],
		[[{ use: missing }, { use: missing }], "kept, newest: file-missing use 2"],
		[
			[{ edition: missing }, { edition: gone }],
			"kept, newest: unreachable edition 2",
		],
	];
	for (const [attempts, expected] of courses) {
		strictEqual(await courseOf(...attempts), expected);
	}
	const others: readonly Kind[] = [gone, "file-damaged", "format-unknown"];
	for (const kind of others) {
		strictEqual(await courseOf({ use: kind }), `kept: ${kind} use 1`);
		strictEqual(await courseOf({ edition: kind }), `kept: ${kind} edition 1`);
	}
});

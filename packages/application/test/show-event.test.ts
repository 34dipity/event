import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import type { Result } from "@event/domain";
import { sampleAreas, sampleEvents } from "@event/samples";
import * as application from "../src/index.ts";
import { known } from "./checked.ts";
import { contentOf, editionOf } from "./editions.ts";

function catalogOf(
	answer: Result<application.Edition, application.CatalogFailure>,
): application.Catalog {
	return { edition: async () => answer };
}

test("showEvent gives the document of an event and knows no other event", async () => {
	ok("showEvent" in application);
	const [record, other] = sampleEvents();
	const held = known(record);
	const edition = editionOf(contentOf([held]));
	const catalog = catalogOf({ ok: true, value: edition });
	const path = sampleAreas().filter(({ area }) => /^13(?:113)?$/.test(area));
	deepStrictEqual(await application.showEvent(catalog, held.id), {
		ok: true,
		value: { kind: "document", document: { record: held, areas: path } },
	});
	deepStrictEqual(await application.showEvent(catalog, known(other).id), {
		ok: true,
		value: { kind: "unknown" },
	});
});

test("showEvent asks the newest edition when the kept one misses a file", async () => {
	ok("showEvent" in application);
	const event = known(sampleEvents()[0]).id;
	const asked: string[] = [];
	const catalog: application.Catalog = {
		edition: async (wanted) => {
			const answer = async (
				id: typeof event,
			): ReturnType<application.Edition["event"]> => {
				asked.push(`${wanted} ${id}`);
				return wanted === "newest"
					? { ok: true, value: { kind: "withdrawn" } }
					: {
							ok: false,
							reason: { kind: "file-missing", file: "a", cause: undefined },
						};
			};
			const edition = { ...editionOf(contentOf([])), event: answer };
			return { ok: true, value: edition };
		},
	};
	deepStrictEqual(await application.showEvent(catalog, event), {
		ok: true,
		value: { kind: "withdrawn" },
	});
	deepStrictEqual(asked, [`kept ${event}`, `newest ${event}`]);
});

test("showEvent reports the failure of a catalog", async () => {
	ok("showEvent" in application);
	const reason: application.CatalogFailure = {
		kind: "unreachable",
		file: "current.json",
		cause: undefined,
	};
	const silent = catalogOf({ ok: false, reason });
	const event = known(sampleEvents()[0]).id;
	deepStrictEqual(await application.showEvent(silent, event), {
		ok: false,
		reason,
	});
});

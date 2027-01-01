import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

function listOf(...rows: readonly string[]): string {
	return ["code,name", ...rows, ""].join("\n");
}

test("readAreaTable reads the code and the name of each line", () => {
	ok("readAreaTable" in adapters);
	const rows = ["46,海辺県", "45100,星見市", "45,星見県", "45101,星見市南区"];
	const value = [
		{ area: "45", name: "星見県" },
		{ area: "45100", name: "星見市" },
		{ area: "45101", name: "星見市南区" },
		{ area: "46", name: "海辺県" },
	];
	const read = adapters.readAreaTable(listOf(...rows));
	deepStrictEqual(read, { ok: true, value });
});

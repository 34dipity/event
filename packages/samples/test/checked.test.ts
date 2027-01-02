import { ok, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { line, yen } from "@event/domain";
import * as checked from "../src/checked.ts";

test("a sample fails with the reason of a value that the domain refuses", () => {
	ok("accepted" in checked);
	strictEqual(checked.accepted(line("Example")), "Example");
	throws(() => checked.accepted(line("")), {
		message: "The domain refuses a value of a sample: empty.",
	});
});

test("a sample fails when the domain refuses a value without a reason", () => {
	ok("known" in checked);
	strictEqual(checked.known(yen(0)), 0);
	throws(() => checked.known(yen(-1)), {
		message: "The domain refuses a value of a sample.",
	});
});

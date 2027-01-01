import { doesNotReject, strictEqual, throws } from "node:assert/strict";
import { test } from "node:test";
import { line } from "@event/domain";

test("a sample fails with the reason of a value that the domain refuses", async () => {
	const opened = import("../src/checked.ts");
	await doesNotReject(opened);
	const { accepted } = await opened;
	strictEqual(accepted(line("Example")), "Example");
	throws(() => accepted(line("")), {
		message: "The domain refuses a value of a sample: empty.",
	});
});

import { match, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);
const routeTree = new URL("apps/web/src/routeTree.gen.ts", root);

test("the routes recipe writes the route tree of the web app", () => {
	const routes = spawnSync("just", ["routes"], { cwd: root, encoding: "utf8" });
	strictEqual(routes.status, 0, routes.stdout + routes.stderr);
	match(readFileSync(routeTree, "utf8"), /export const routeTree/);
});

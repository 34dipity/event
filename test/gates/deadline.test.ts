import { match, strictEqual } from "node:assert/strict";
import { type SpawnSyncReturns, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { test } from "node:test";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const outlives = ["sh", "-c", "sleep 20 & echo started; wait"];

function within(...call: string[]): SpawnSyncReturns<string> {
	const line = ["test/gates/deadline.ts", ...call];
	const limits = { cwd: root, encoding: "utf8", timeout: 10_000 } as const;
	return spawnSync("node", line, limits);
}

test("a command that ends before the deadline keeps its exit status", () => {
	for (const status of [0, 3]) {
		const ended = within("30", "sh", "-c", `exit ${status}`);
		strictEqual(ended.status, status);
	}
});

test("a command that a signal ends fails with the name of the signal", () => {
	const ended = within("30", "sh", "-c", "kill -KILL $$");
	match(ended.stderr, /^sh ended by SIGKILL\.$/m);
	strictEqual(ended.status, 1);
});

test("the deadline ends a command with every process that it started", () => {
	const ended = within("3", ...outlives);
	strictEqual(ended.error, undefined);
	strictEqual(ended.stdout, "started\n");
	match(ended.stderr, /^sh outlived its deadline of 3 s\.$/m);
	strictEqual(ended.status, 124);
});

test("the deadline refuses a call without a usable limit or a command", () => {
	const calls = ["", "5", "0 true", "-1 true", "soon true", "2147484 true"];
	for (const call of calls) {
		const refused = within(...call.split(" "));
		match(refused.stderr, /^usage: deadline SECONDS COMMAND/);
		strictEqual(refused.status, 125, call);
	}
	strictEqual(within("2147483", "true").status, 0);
});

test("a command that cannot start fails with the reason", () => {
	const missing = within("5", "no-such-command-for-the-deadline");
	match(missing.stderr, /^spawn no-such-command-for-the-deadline ENOENT$/m);
	strictEqual(missing.status, 127);
});

const holdTheStart = `
import child from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
const { spawn } = child;
child.spawn = (...call) => {
	const started = spawn(...call);
	Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
	return started;
};
syncBuiltinESMExports();
`;

test("a signal during the start of a command ends every process", async () => {
	const hold = `data:text/javascript,${encodeURIComponent(holdTheStart)}`;
	const program = ["--import", hold, "test/gates/deadline.ts"];
	const line = [...program, "30", ...outlives];
	const statuses = { SIGHUP: 129, SIGINT: 130, SIGTERM: 143 } as const;
	for (const signal of ["SIGHUP", "SIGINT", "SIGTERM"] as const) {
		const watched = spawn("node", line, {
			cwd: root,
			stdio: ["ignore", "pipe", "inherit"],
		});
		const closed = new Promise<number | null>((resolve) => {
			watched.on("close", resolve);
		});
		await once(watched.stdout, "data");
		watched.kill(signal);
		const late = setTimeout(8000, "a process still runs", { ref: false });
		strictEqual(await Promise.race([closed, late]), statuses[signal]);
	}
});

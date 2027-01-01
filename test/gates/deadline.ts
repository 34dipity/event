import { spawn } from "node:child_process";
import { writeSync } from "node:fs";
import { constants } from "node:os";

const EXPIRED = 124;
const REFUSED = 125;
const NOT_STARTED = 127;
const LONGEST_TIMER = 2_147_483_647;
const { SIGHUP, SIGINT, SIGTERM } = constants.signals;

function fail(status: number, reason: string): never {
	writeSync(process.stderr.fd, `${reason}\n`);
	process.exit(status);
}

const [seconds = "", command = "", ...rest] = process.argv.slice(2);
const limit = Number(seconds) * 1000;

if (!(limit > 0 && limit <= LONGEST_TIMER) || command === "") {
	fail(REFUSED, "usage: deadline SECONDS COMMAND [ARGUMENT]...");
}

for (const [name, signal] of Object.entries({ SIGHUP, SIGINT, SIGTERM })) {
	process.on(name, () => {
		endEveryProcess();
		process.exit(128 + signal);
	});
}

const started = spawn(command, rest, {
	detached: true,
	stdio: ["ignore", "inherit", "inherit"],
});

function endEveryProcess(): void {
	if (started.pid !== undefined) {
		process.kill(-started.pid, "SIGKILL");
	}
}

started.on("error", (error) => fail(NOT_STARTED, error.message));
started.on("exit", (status, signal) => {
	if (status === null) {
		fail(1, `${command} ended by ${String(signal)}.`);
	}
	process.exit(status);
});

setTimeout(() => {
	endEveryProcess();
	fail(EXPIRED, `${command} outlived its deadline of ${seconds} s.`);
}, limit);

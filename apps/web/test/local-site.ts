import { type DisposableTempDir, mkdtempDisposable } from "node:fs/promises";
import type { Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Miniflare } from "miniflare";
import configuration from "../cloudflare.config.ts";

export type Files = Readonly<Record<string, string>>;

function simulator(state: string): Miniflare {
	const { name, compatibilityDate, env } = configuration.worker;
	const empty = { type: "esm", contents: "export default {}" } as const;
	const manifest = { mainModule: "empty.js", modules: { "empty.js": empty } };
	return new Miniflare({
		enableDevRegistry: false,
		resourcePersistencePath: join(state, "v3"),
		workers: [{ config: { name, compatibilityDate, env, manifest } }],
	});
}

/** The origin at which a test reaches a listening server. */
export function originOf(server: Pick<Server, "address"> | null): string {
	const address = server?.address();
	if (typeof address !== "object" || address === null) {
		throw new Error("The server has no TCP address.");
	}
	return `http://127.0.0.1:${address.port}`;
}

/** Creates the state of one local server, whose bucket holds the files under their keys. */
export async function localState(files: Files): Promise<DisposableTempDir> {
	const state = await mkdtempDisposable(join(tmpdir(), "event-state-"));
	const platform = simulator(state.path);
	const bucket = await platform.getR2Bucket("CATALOG");
	for (const [key, text] of Object.entries(files)) {
		await bucket.put(key, text);
	}
	await platform.dispose();
	return state;
}

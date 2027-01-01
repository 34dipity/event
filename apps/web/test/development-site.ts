import { join } from "node:path";
import { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { site } from "../vite.config.ts";
import { type Files, localState, originOf } from "./local-site.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

/** Serves the source of the app until the last test of the calling file ends. */
export async function serveSource(files: Files = {}): Promise<string> {
	const resources = new AsyncDisposableStack();
	after(() => resources.disposeAsync());
	const { path } = resources.use(await localState(files));
	const server = await createServer({
		...site(path),
		configFile: false,
		root,
		cacheDir: join(path, "vite"),
		logLevel: "silent",
		server: { host: "127.0.0.1", port: 0 },
	});
	resources.defer(() => server.close());
	await server.listen();
	return originOf(server.httpServer);
}

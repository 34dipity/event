import { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createBuilder, preview } from "vite";
import { site } from "../../vite.config.ts";
import { type Files, localState, originOf } from "../local-site.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));

/** Builds the app and serves it until the last test of the calling file ends. */
export async function serveBuiltSite(files: Files = {}): Promise<string> {
	const builder = await createBuilder({ root, logLevel: "silent" });
	await builder.buildApp();
	const resources = new AsyncDisposableStack();
	after(() => resources.disposeAsync());
	const { path } = resources.use(await localState(files));
	const server = await preview({
		...site(path),
		configFile: false,
		root,
		logLevel: "silent",
		preview: { host: "127.0.0.1", port: 0 },
	});
	resources.defer(() => server.close());
	return originOf(server.httpServer);
}

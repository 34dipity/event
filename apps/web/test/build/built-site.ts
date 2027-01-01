import { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createBuilder, preview } from "vite";

const root = fileURLToPath(new URL("../../", import.meta.url));

/** Builds the app and serves it until the last test of the calling file ends. */
export async function serveBuiltSite(): Promise<string> {
	const builder = await createBuilder({ root, logLevel: "silent" });
	await builder.buildApp();
	const server = await preview({
		root,
		logLevel: "silent",
		preview: { host: "127.0.0.1", port: 0 },
	});
	after(() => server.close());
	const address = server.httpServer.address();
	if (typeof address !== "object" || address === null) {
		throw new Error("The preview server has no TCP address.");
	}
	return `http://127.0.0.1:${address.port}`;
}

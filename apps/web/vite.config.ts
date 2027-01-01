import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const styleRuntime = new Set([
	"@vanilla-extract/css",
	"@vanilla-extract/css/fileScope",
	"@vanilla-extract/css/adapter",
]);

/**
 * The style plugin lists its runtime as external for the server environment.
 * The Cloudflare plugin refuses every external module in a Worker.
 * Compiled style files import no runtime, so no bundle needs the listed modules.
 */
const dropExternalStyleRuntime: Plugin = {
	name: "drop-external-style-runtime",
	configEnvironment(name, environment): void {
		const resolve = environment.resolve;
		if (name !== "ssr" || !Array.isArray(resolve?.external)) return;
		resolve.external = resolve.external.filter(
			(module) => !styleRuntime.has(module),
		);
	},
};

export default defineConfig({
	plugins: [
		cloudflare({
			viteEnvironment: { name: "ssr" },
			inspectorPort: false,
			remoteBindings: false,
		}),
		vanillaExtractPlugin(),
		dropExternalStyleRuntime,
		tanstackStart(),
		react({ compiler: true }),
	],
});

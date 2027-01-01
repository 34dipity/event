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

/** A Worker resolves no packages at run time, so its bundle holds the style runtime. */
const bundleStyleRuntimeInWorker: Plugin = {
	name: "bundle-style-runtime-in-worker",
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
		bundleStyleRuntimeInWorker,
		tanstackStart(),
		react({ compiler: true }),
	],
});

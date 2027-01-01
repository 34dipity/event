import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "event-web",
		entrypoint: "./src/server.ts",
		compatibilityDate: "2026-12-01",
		compatibilityFlags: ["nodejs_compat"],
		workersDev: false,
		previewUrls: false,
		env: { CATALOG: bindings.r2({ name: "event-catalog" }) },
	},
});

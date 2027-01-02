import render, { createServerEntry } from "@tanstack/react-start/server-entry";
import { catalogFile } from "../worker/catalog-file.ts";

export default createServerEntry({
	async fetch(request, options) {
		if (request.method !== "GET" && request.method !== "HEAD") {
			return new Response("Use GET or HEAD.", {
				status: 405,
				headers: { Allow: "GET, HEAD" },
			});
		}
		const { pathname } = new URL(request.url);
		if (pathname.startsWith("/catalog/")) {
			return catalogFile(pathname);
		}
		const page = await render.fetch(request, options);
		if (page.status === 404) {
			page.headers.set("Cache-Control", "no-store");
		}
		return page;
	},
});

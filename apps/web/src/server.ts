import render, { createServerEntry } from "@tanstack/react-start/server-entry";
import { catalogFile } from "../worker/catalog-file.ts";

export default createServerEntry({
	fetch(request, options) {
		if (request.method !== "GET" && request.method !== "HEAD") {
			return new Response("Use GET or HEAD.", {
				status: 405,
				headers: { Allow: "GET, HEAD" },
			});
		}
		const { pathname } = new URL(request.url);
		return pathname.startsWith("/catalog/")
			? catalogFile(pathname)
			: render.fetch(request, options);
	},
});

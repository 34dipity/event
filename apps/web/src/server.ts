import render, { createServerEntry } from "@tanstack/react-start/server-entry";

export default createServerEntry({
	fetch(request, options) {
		if (request.method !== "GET" && request.method !== "HEAD") {
			return new Response("Use GET or HEAD.", {
				status: 405,
				headers: { Allow: "GET, HEAD" },
			});
		}
		return render.fetch(request, options);
	},
});

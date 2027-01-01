import { env } from "cloudflare:workers";

function lifetimeOf(path: string): string {
	return path === "/catalog/current.json"
		? "max-age=30, s-maxage=30"
		: "max-age=2592000, s-maxage=86400, immutable";
}

/** Answers a request for a file of the catalog from its bucket. */
export async function catalogFile(path: string): Promise<Response> {
	const file = await env.CATALOG.get(path.slice(1));
	return file === null
		? new Response(null, {
				status: 404,
				headers: { "Cache-Control": "no-store" },
			})
		: new Response(file.body, {
				headers: {
					"Cache-Control": lifetimeOf(path),
					"Content-Type": "application/json",
				},
			});
}

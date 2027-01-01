import { env } from "cloudflare:workers";

/** Answers a request for a file of the catalog from its bucket. */
export async function catalogFile(): Promise<Response> {
	const file = await env.CATALOG.get("catalog/current.json");
	return file === null
		? new Response(null, {
				status: 404,
				headers: { "Cache-Control": "no-store" },
			})
		: new Response(file.body, {
				headers: {
					"Cache-Control": "max-age=30, s-maxage=30",
					"Content-Type": "application/json",
				},
			});
}

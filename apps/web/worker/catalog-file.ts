import { env } from "cloudflare:workers";

const NAMED_BY_CONTENT = /^\/catalog\/[a-z]+\/(?:[\da-z]+-)?[\da-f]{64}\.json$/;

function lifetimeOf(path: string): string | undefined {
	if (path === "/catalog/current.json") {
		return "max-age=30, s-maxage=30";
	}
	return NAMED_BY_CONTENT.test(path)
		? "max-age=2592000, s-maxage=86400, immutable"
		: undefined;
}

function missing(): Response {
	return new Response(null, {
		status: 404,
		headers: { "Cache-Control": "no-store" },
	});
}

/** Answers a request for a file of the catalog from its bucket. */
export async function catalogFile(path: string): Promise<Response> {
	const lifetime = lifetimeOf(path);
	if (lifetime === undefined) {
		return missing();
	}
	const file = await env.CATALOG.get(path.slice(1));
	return file === null
		? missing()
		: new Response(file.body, {
				headers: {
					"Cache-Control": lifetime,
					"Content-Type": "application/json",
				},
			});
}

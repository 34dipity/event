/** Answers a request for a file of the catalog. */
export function catalogFile(): Response {
	return new Response(null, {
		status: 404,
		headers: { "Cache-Control": "no-store" },
	});
}

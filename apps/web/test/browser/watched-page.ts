import type { BrowserContext } from "playwright-core";

interface Traffic {
	readonly requests: readonly string[];
	readonly foreign: readonly string[];
	readonly errors: readonly string[];
}

/** Records what the pages of a context request and report, and answers for other origins. */
export async function watch(
	context: BrowserContext,
	origin: string,
): Promise<Traffic> {
	const requests: string[] = [];
	const foreign: string[] = [];
	const errors: string[] = [];
	const leaves = (url: URL): boolean =>
		/^(?:http|ws)s?:$/.test(url.protocol) && url.origin !== origin;
	const record = (address: string): void => {
		requests.push(address);
		if (leaves(new URL(address))) foreign.push(address);
	};
	context.on("request", (request) => record(request.url()));
	context.on("weberror", (error) => errors.push(error.error().message));
	context.on("console", (message) => {
		if (message.type() === "error") errors.push(message.text());
	});
	await context.route(leaves, (route) => route.fulfill({ status: 204 }));
	await context.routeWebSocket(/^/, (socket) => record(socket.url()));
	return { requests, foreign, errors };
}

import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen.ts";

export function getRouter(): ReturnType<typeof createSiteRouter> {
	return createSiteRouter();
}

function createSiteRouter() {
	return createRouter({ routeTree, scrollRestoration: true });
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof createSiteRouter>;
	}
}

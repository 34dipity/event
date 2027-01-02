import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen.ts";
import { FailurePage } from "./ui/failure-page.tsx";

export function getRouter(): ReturnType<typeof createSiteRouter> {
	return createSiteRouter();
}

function createSiteRouter() {
	return createRouter({
		routeTree,
		scrollRestoration: true,
		defaultErrorComponent: FailurePage,
		defaultViewTransition: true,
	});
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof createSiteRouter>;
	}
}

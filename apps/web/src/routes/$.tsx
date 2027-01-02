import { createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/$")({
	staticData: { part: undefined },
	loader: () => notFound(),
});

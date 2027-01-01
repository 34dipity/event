import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { PageTitle } from "../ui/page-title.tsx";

export const Route = createFileRoute("/about")({
	staticData: { part: "about" },
	component: AboutPage,
});

function AboutPage(): ReactElement {
	return <PageTitle>サイトについて</PageTitle>;
}

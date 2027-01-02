import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
	useMatches,
} from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { NotFoundPage } from "../ui/not-found-page.tsx";
import { page } from "../ui/page.css.ts";
import { SiteFooter } from "../ui/site-footer.tsx";
import { SiteHeader } from "../ui/site-header.tsx";
import type { SitePart } from "../ui/site-parts.ts";
import { SkipLink } from "../ui/skip-link.tsx";
import { body } from "../ui/theme.css.ts";
import { useFailurePage } from "../ui/use-failure-page.ts";
import { useTitleFocus } from "../ui/use-title-focus.ts";

declare module "@tanstack/react-router" {
	interface StaticDataRouteOption {
		readonly part: SitePart | undefined;
	}
}

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
		],
	}),
	staticData: { part: undefined },
	shellComponent: Document,
	component: Frame,
	notFoundComponent: NotFoundPage,
});

function Document({
	children,
}: {
	readonly children: ReactNode;
}): ReactElement {
	return (
		<html lang="ja">
			<head>
				<HeadContent />
			</head>
			<body className={body}>
				{children}
				<Scripts />
			</body>
		</html>
	);
}

function Frame(): ReactElement {
	useTitleFocus();
	useFailurePage();
	const openPart = useMatches({
		select: (matches) => matches.at(-1)?.staticData.part,
	});
	return (
		<>
			<SkipLink />
			<SiteHeader openPart={openPart} />
			<main className={page}>
				<Outlet />
			</main>
			<SiteFooter />
		</>
	);
}

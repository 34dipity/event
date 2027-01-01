import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";
import { SiteHeader } from "../ui/site-header.tsx";
import { body } from "../ui/theme.css.ts";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
		],
	}),
	shellComponent: Document,
	component: Frame,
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
	return (
		<>
			<SiteHeader openPart="events" />
			<main>
				<Outlet />
			</main>
		</>
	);
}

import type { ReactElement } from "react";
import { pageTitle } from "./page.css.ts";
import { SITE_NAME } from "./site-name.ts";

/** The heading of a page, which also gives the document its title. */
export function PageTitle({
	children,
}: {
	readonly children: string;
}): ReactElement {
	return (
		<>
			<title>{`${children} | ${SITE_NAME}`}</title>
			<h1 className={pageTitle}>{children}</h1>
		</>
	);
}

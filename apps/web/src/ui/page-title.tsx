import type { ReactElement } from "react";
import { pageTitle } from "./page.css.ts";
import { PAGE_TITLE_ID } from "./page-title-id.ts";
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
			<h1 className={pageTitle} id={PAGE_TITLE_ID} tabIndex={-1}>
				{children}
			</h1>
		</>
	);
}

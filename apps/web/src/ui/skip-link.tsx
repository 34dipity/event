import type { ReactElement } from "react";
import { PAGE_TITLE_ID } from "./page-title-id.ts";
import { skipLink } from "./skip-link.css.ts";

/** Leads past the header to the title of the page and shows itself on focus alone. */
export function SkipLink(): ReactElement {
	return (
		<a className={skipLink} href={`#${PAGE_TITLE_ID}`}>
			本文へ移動
		</a>
	);
}

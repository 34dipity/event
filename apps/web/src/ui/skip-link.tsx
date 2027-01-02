import type { ReactElement } from "react";
import { label } from "./control.css.ts";
import { Icon } from "./icon.tsx";
import { PAGE_TITLE_ID } from "./page-title-id.ts";
import { skipLink } from "./skip-link.css.ts";

/** Leads past the header to the title of the page and shows itself on focus alone. */
export function SkipLink(): ReactElement {
	return (
		<a className={skipLink} href={`#${PAGE_TITLE_ID}`}>
			<Icon name="Arrow down" />
			<span className={label}>本文へ移動</span>
		</a>
	);
}

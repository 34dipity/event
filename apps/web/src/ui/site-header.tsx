import type { ReactElement } from "react";
import { SiteLink } from "./site-link.tsx";
import { SITE_NAME } from "./site-name.ts";

export function SiteHeader(): ReactElement {
	return (
		<header>
			<SiteLink current={false} to="/">
				{SITE_NAME}
			</SiteLink>
		</header>
	);
}

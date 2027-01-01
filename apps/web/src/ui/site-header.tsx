import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { SITE_NAME } from "./site-name.ts";

export function SiteHeader(): ReactElement {
	return (
		<header>
			<Link to="/">{SITE_NAME}</Link>
		</header>
	);
}

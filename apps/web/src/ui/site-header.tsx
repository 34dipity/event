import type { ReactElement } from "react";
import { SiteLink } from "./site-link.tsx";
import { SITE_NAME } from "./site-name.ts";
import { SITE_PARTS, type SitePart } from "./site-parts.ts";

/** The name of the site and its navigation, which marks the part that holds the open page. */
export function SiteHeader({
	openPart,
}: {
	readonly openPart: SitePart | undefined;
}): ReactElement {
	return (
		<header>
			<SiteLink current={false} to="/">
				{SITE_NAME}
			</SiteLink>
			<nav aria-label="メイン">
				<ul>
					{SITE_PARTS.map(({ part, address, label }) => (
						<li key={part}>
							<SiteLink current={part === openPart} to={address}>
								{label}
							</SiteLink>
						</li>
					))}
				</ul>
			</nav>
		</header>
	);
}

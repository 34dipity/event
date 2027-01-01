import type { ReactElement } from "react";
import { SiteLink } from "./site-link.tsx";
import { SITE_NAME } from "./site-name.ts";
import { SITE_PARTS } from "./site-parts.ts";

export function SiteHeader(): ReactElement {
	return (
		<header>
			<SiteLink current={false} to="/">
				{SITE_NAME}
			</SiteLink>
			<nav aria-label="メイン">
				<ul>
					{SITE_PARTS.map(({ part, address, label }) => (
						<li key={part}>
							<SiteLink current={false} to={address}>
								{label}
							</SiteLink>
						</li>
					))}
				</ul>
			</nav>
		</header>
	);
}

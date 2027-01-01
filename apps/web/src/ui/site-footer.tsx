import type { ReactElement } from "react";
import { SITE_PARTS } from "./site-parts.ts";
import { StandaloneLink } from "./standalone-link.tsx";

export function SiteFooter(): ReactElement {
	return (
		<footer>
			<nav aria-label="フッター">
				<ul>
					{SITE_PARTS.map(({ part, address, icon, label }) => (
						<li key={part}>
							<StandaloneLink address={address} icon={icon}>
								{label}
							</StandaloneLink>
						</li>
					))}
				</ul>
			</nav>
		</footer>
	);
}

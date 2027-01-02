import type { ReactElement } from "react";
import { linkList } from "./link-list.css.ts";
import { footer } from "./site-footer.css.ts";
import { SITE_PARTS } from "./site-parts.ts";
import { StandaloneLink } from "./standalone-link.tsx";

export function SiteFooter(): ReactElement {
	return (
		<footer className={footer}>
			<nav aria-label="フッター">
				<ul className={linkList}>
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

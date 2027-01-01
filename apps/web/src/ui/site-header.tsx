import type { ReactElement } from "react";
import { label } from "./control.css.ts";
import { NavigationLink } from "./navigation-link.tsx";
import { header, navigation, wordmark } from "./site-header.css.ts";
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
		<header className={header}>
			<SiteLink className={wordmark} current={false} to="/">
				<span className={label}>{SITE_NAME}</span>
			</SiteLink>
			<nav aria-label="メイン">
				<ul className={navigation}>
					{SITE_PARTS.map(({ part, address, icon, label: text }) => (
						<li key={part}>
							<NavigationLink
								address={address}
								current={part === openPart}
								icon={icon}
							>
								{text}
							</NavigationLink>
						</li>
					))}
				</ul>
			</nav>
		</header>
	);
}

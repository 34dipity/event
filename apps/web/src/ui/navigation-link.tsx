import type { ComponentProps, ReactElement } from "react";
import { label } from "./control.css.ts";
import { Icon } from "./icon.tsx";
import { navigationLink } from "./navigation-link.css.ts";
import { SiteLink } from "./site-link.tsx";
import type { SITE_PARTS } from "./site-parts.ts";

/** A link of the header that marks the part of the site with the open page. */
export function NavigationLink({
	address,
	current,
	icon,
	children,
}: {
	readonly address: (typeof SITE_PARTS)[number]["address"];
	readonly current: boolean;
	readonly icon: ComponentProps<typeof Icon>["name"];
	readonly children: string;
}): ReactElement {
	return (
		<SiteLink className={navigationLink} current={current} to={address}>
			<Icon name={icon} />
			<span className={label}>{children}</span>
		</SiteLink>
	);
}

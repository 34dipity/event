import type { ComponentProps, ReactElement } from "react";
import { Icon } from "./icon.tsx";
import { SiteLink } from "./site-link.tsx";
import type { SITE_PARTS } from "./site-parts.ts";

/** A link that stands outside a sentence and leads with an icon. */
export function StandaloneLink({
	address,
	icon,
	children,
}: {
	readonly address: (typeof SITE_PARTS)[number]["address"];
	readonly icon: ComponentProps<typeof Icon>["name"];
	readonly children: string;
}): ReactElement {
	return (
		<SiteLink current={false} to={address}>
			<Icon name={icon} />
			{children}
		</SiteLink>
	);
}

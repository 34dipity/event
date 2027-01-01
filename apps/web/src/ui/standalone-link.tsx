import type { ComponentProps, ReactElement } from "react";
import { label } from "./control.css.ts";
import { Icon } from "./icon.tsx";
import { SiteLink } from "./site-link.tsx";
import type { SITE_PARTS } from "./site-parts.ts";
import { standaloneLink } from "./standalone-link.css.ts";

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
		<SiteLink className={standaloneLink} current={false} to={address}>
			<Icon name={icon} />
			<span className={label}>{children}</span>
		</SiteLink>
	);
}

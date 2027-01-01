import type { ReactElement } from "react";
import { label } from "./control.css.ts";
import { externalLink } from "./external-link.css.ts";
import { Icon } from "./icon.tsx";

/** A link to another site, which opens in the same tab. */
export function ExternalLink({
	address,
	children,
}: {
	readonly address: string;
	readonly children: string;
}): ReactElement {
	return (
		<a className={externalLink} href={address}>
			<span className={label}>{children}</span>
			<Icon name="External link" />
		</a>
	);
}

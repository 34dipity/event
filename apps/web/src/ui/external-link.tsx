import type { ReactElement } from "react";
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
		<a href={address}>
			{children}
			<Icon name="External link" />
		</a>
	);
}

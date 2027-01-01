import { createLink } from "@tanstack/react-router";
import type { ComponentPropsWithRef, ReactElement } from "react";

interface AnchorProps extends ComponentPropsWithRef<"a"> {
	readonly current: boolean;
}

function Anchor({
	children,
	current,
	...attributes
}: AnchorProps): ReactElement {
	return (
		<a {...attributes} aria-current={current ? "page" : undefined}>
			{children}
		</a>
	);
}

/** A link inside the site, which marks the open page only when its caller says so. */
export const SiteLink = createLink(Anchor);

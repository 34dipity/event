import { createLink, type LinkComponent } from "@tanstack/react-router";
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

const RouterLink = createLink(Anchor);

/** A link inside the site, which fades to its page and marks the open one only when its caller says so. */
export const SiteLink: LinkComponent<typeof Anchor> = (properties) => (
	<RouterLink viewTransition {...properties} />
);

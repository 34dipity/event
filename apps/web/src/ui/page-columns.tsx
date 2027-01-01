import type { ReactElement, ReactNode } from "react";
import { columns, sections, titleColumn } from "./page.css.ts";

/** Puts the sections of a page beside its introduction on a wide window and below it on a phone. */
export function PageColumns({
	introduction,
	children,
}: {
	readonly introduction: ReactNode;
	readonly children: ReactNode;
}): ReactElement {
	return (
		<div className={columns}>
			<div className={titleColumn}>{introduction}</div>
			<div className={sections}>{children}</div>
		</div>
	);
}

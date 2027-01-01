import type { ReactElement, ReactNode } from "react";
import { section, sectionTitle } from "./page.css.ts";

export function PageSection({
	title,
	children,
}: {
	readonly title: string;
	readonly children: ReactNode;
}): ReactElement {
	return (
		<section className={section}>
			<h2 className={sectionTitle}>{title}</h2>
			{children}
		</section>
	);
}

import type { ReactElement, ReactNode } from "react";

export function PageSection({
	title,
	children,
}: {
	readonly title: string;
	readonly children: ReactNode;
}): ReactElement {
	return (
		<section>
			<h2>{title}</h2>
			{children}
		</section>
	);
}

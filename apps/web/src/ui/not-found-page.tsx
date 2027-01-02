import type { ReactElement } from "react";
import { PageTitle } from "./page-title.tsx";
import { Paragraph } from "./paragraph.tsx";
import { StandaloneLink } from "./standalone-link.tsx";

export function NotFoundPage(): ReactElement {
	return (
		<>
			<PageTitle>ページが見つかりません</PageTitle>
			<Paragraph sentences={["URLが変わったか、ページがなくなりました。"]} />
			<StandaloneLink address="/" icon="List">
				イベントを探す
			</StandaloneLink>
		</>
	);
}

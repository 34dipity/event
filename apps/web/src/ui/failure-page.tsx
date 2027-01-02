import type { ReactElement } from "react";
import { PageTitle } from "./page-title.tsx";
import { Paragraph } from "./paragraph.tsx";

export function FailurePage(): ReactElement {
	return (
		<>
			<PageTitle>ページを表示できませんでした</PageTitle>
			<Paragraph sentences={["時間をおいて、もう一度読み込んでください。"]} />
		</>
	);
}

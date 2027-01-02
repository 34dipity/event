import type { ReactElement } from "react";
import { Button } from "./button.tsx";
import { PageTitle } from "./page-title.tsx";
import { Paragraph } from "./paragraph.tsx";

export function FailurePage(): ReactElement {
	return (
		<>
			<PageTitle>ページを表示できませんでした</PageTitle>
			<Paragraph sentences={["時間をおいて、もう一度読み込んでください。"]} />
			<Button icon="Reload" onPress={() => location.reload()}>
				再読み込み
			</Button>
		</>
	);
}

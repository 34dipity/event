import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { PageColumns } from "../ui/page-columns.tsx";
import { PageSection } from "../ui/page-section.tsx";
import { PageTitle } from "../ui/page-title.tsx";
import { Paragraph } from "../ui/paragraph.tsx";
import { SITE_NAME } from "../ui/site-name.ts";

export const Route = createFileRoute("/about")({
	staticData: { part: "about" },
	component: AboutPage,
});

function AboutPage(): ReactElement {
	return (
		<PageColumns introduction={<PageTitle>サイトについて</PageTitle>}>
			<PageSection title="目的">
				<Paragraph
					sentences={[
						`${SITE_NAME}は、日付と地域でイベントを探すサイトです。`,
						"展示、コラボカフェ、ポップアップストア、同人誌即売会、祭り、見本市、カンファレンスなどを扱います。",
						"申し込みと詳しい内容は、公式ページへ案内します。",
					]}
				/>
			</PageSection>
			<PageSection title="掲載する情報">
				<Paragraph
					sentences={[
						"名称、日時、会場、住所、料金、予約の要否、主催団体、分類、開催状態を掲載します。",
						"公式ページの文章は転載しません。",
						"短い説明は、公式ページで確かめた事実から新しく書いています。",
						"主催の欄には団体の名称を掲載し、個人の氏名は掲載しません。",
						"広告とアフィリエイトリンクはありません。",
					]}
				/>
			</PageSection>
			<PageSection title="確認の方法">
				<Paragraph
					sentences={[
						"AIエージェントが公式ページを読み、記録を作ります。",
						"別のAIエージェントが、記録を公式ページと照合します。",
						"イベントのページには、情報源と最終確認の日時を示します。",
						"最終確認の後に、日程や料金が変わることがあります。",
						"出かける前に、公式ページで確かめてください。",
					]}
				/>
			</PageSection>
			<PageSection title="検索の条件とURL">
				<Paragraph
					sentences={[
						"検索の条件はURLに入ります。",
						"URLを保存または共有すると、同じ条件の一覧を開けます。",
					]}
				/>
			</PageSection>
		</PageColumns>
	);
}

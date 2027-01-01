import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { ExternalLink } from "../ui/external-link.tsx";
import { linkList } from "../ui/link-list.css.ts";
import { PageColumns } from "../ui/page-columns.tsx";
import { PageSection } from "../ui/page-section.tsx";
import { PageTitle } from "../ui/page-title.tsx";
import { Paragraph } from "../ui/paragraph.tsx";

const PLATFORMS = [
	{ name: "connpass", address: "https://connpass.com/" },
	{ name: "Doorkeeper", address: "https://www.doorkeeper.jp/" },
	{ name: "TECH PLAY", address: "https://techplay.jp/" },
	{ name: "Peatix", address: "https://peatix.com/" },
];

export const Route = createFileRoute("/coverage")({
	staticData: { part: "coverage" },
	component: CoveragePage,
});

function CoveragePage(): ReactElement {
	return (
		<PageColumns
			introduction={
				<>
					<PageTitle>収録範囲</PageTitle>
					<Paragraph
						sentences={[
							"公式ページで日程と会場を確かめたイベントを収録しています。",
							"一覧にないイベントもあります。",
						]}
					/>
				</>
			}
		>
			<PageSection title="収録していないイベント基盤">
				<Paragraph
					sentences={[
						"次の基盤に掲載されたイベントは、収録していません。",
						"各基盤のサイトで探せます。",
					]}
				/>
				<ul className={linkList}>
					{PLATFORMS.map(({ name, address }) => (
						<li key={name}>
							<ExternalLink address={address}>{name}</ExternalLink>
						</li>
					))}
				</ul>
			</PageSection>
		</PageColumns>
	);
}

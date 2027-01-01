import { systemClock } from "@event/adapters";
import { today } from "@event/application";
import { type CivilDate, civilDate } from "@event/domain";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { page } from "../ui/page.css.ts";
import { PageTitle } from "../ui/page-title.tsx";

export const Route = createFileRoute("/")({
	staticData: { part: "events" },
	loader: (): CivilDate => civilDate(today(systemClock)),
	component: FirstPage,
});

function isoDate({ year, month, day }: CivilDate): string {
	const digits = (value: number, length: number): string =>
		String(value).padStart(length, "0");
	return `${digits(year, 4)}-${digits(month, 2)}-${digits(day, 2)}`;
}

function FirstPage(): ReactElement {
	const date = Route.useLoaderData();
	return (
		<div className={page}>
			<PageTitle>イベントを探す</PageTitle>
			<p>
				<time dateTime={isoDate(date)}>
					{`${date.year}年${date.month}月${date.day}日`}
				</time>
				からのイベントを掲載する準備をしています。
			</p>
		</div>
	);
}

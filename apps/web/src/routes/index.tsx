import { systemClock } from "@event/adapters";
import { today } from "@event/application";
import { type CivilDate, civilDate } from "@event/domain";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { page, pageTitle } from "../ui/page.css.ts";

const title = "今日からのイベント";

export const Route = createFileRoute("/")({
	loader: (): CivilDate => civilDate(today(systemClock)),
	head: () => ({ meta: [{ title }] }),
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
		<main className={page}>
			<h1 className={pageTitle}>{title}</h1>
			<p>
				<time dateTime={isoDate(date)}>
					{`${date.year}年${date.month}月${date.day}日`}
				</time>
				からの催しを掲載する準備をしています。
			</p>
		</main>
	);
}

import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { PAGE_TITLE_ID } from "./page-title-id.ts";

/** Moves the focus to the title of each page that the browser opens without a new document. */
export function useTitleFocus(): void {
	const router = useRouter();
	useEffect(
		() =>
			router.subscribe("onRendered", ({ pathChanged }) => {
				if (pathChanged) {
					const title = document.getElementById(PAGE_TITLE_ID);
					title?.focus({ preventScroll: true });
				}
			}),
		[router],
	);
}

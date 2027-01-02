import { useEffect } from "react";

const keepDocument = (event: Event): void => event.preventDefault();

/** Shows the page for a failure where the router would load the document again. */
export function useFailurePage(): void {
	useEffect(() => {
		window.addEventListener("vite:preloadError", keepDocument);
		return () => window.removeEventListener("vite:preloadError", keepDocument);
	}, []);
}

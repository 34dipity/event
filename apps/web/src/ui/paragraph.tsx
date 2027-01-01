import type { ReactElement } from "react";

/** Joins sentences without the space that JSX puts between two lines of text. */
export function Paragraph({
	sentences,
}: {
	readonly sentences: readonly string[];
}): ReactElement {
	return <p>{sentences.join("")}</p>;
}

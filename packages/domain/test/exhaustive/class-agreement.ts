import { deepStrictEqual } from "node:assert/strict";
import * as domain from "../../src/index.ts";
import { brokenSentences } from "../serialized-address.ts";

function isAccepted(text: string): boolean {
	return domain.webAddress(text).ok;
}

export function acceptedLikeTheClass(texts: readonly string[]): number {
	const wrong = texts.filter(
		(text) => isAccepted(text) !== (brokenSentences(text)?.length === 0),
	);
	deepStrictEqual(wrong.slice(0, 20), []);
	return texts.filter(isAccepted).length;
}

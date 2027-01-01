import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";

export type Line = Brand<string, "Line">;

export type LineRefusal =
	| "empty"
	| "too-long"
	| "forbidden-character"
	| "blank-edge"
	| "orphan-mark"
	| "not-normalized";

const AT_MOST_200_CODE_POINTS = /^.{0,200}$/su;
const CONTROL = /[\p{Cc}\p{Zl}\p{Zp}\p{Cs}]/u;
const NEVER_TEXT = /[\p{Noncharacter_Code_Point}\uFFF9-\uFFFD]/u;
const INVISIBLE =
	/(?![\p{Variation_Selector}\u200C\u200D])\p{Default_Ignorable_Code_Point}/u;
const BLANK_EDGE = /^[\s\u2800\u200C\u200D]|[\s\u2800\u200C\u200D]$/u;
const ORPHAN_MARK =
	/^\p{M}|[\s\p{Variation_Selector}\u200C\u200D]\p{Variation_Selector}|[\u200C\u200D]{2}/u;

function forbidden(text: string): boolean {
	return CONTROL.test(text) || NEVER_TEXT.test(text) || INVISIBLE.test(text);
}

function lineRefusal(text: string): LineRefusal | undefined {
	if (text === "") {
		return "empty";
	}
	if (!AT_MOST_200_CODE_POINTS.test(text)) {
		return "too-long";
	}
	if (forbidden(text)) {
		return "forbidden-character";
	}
	if (BLANK_EDGE.test(text)) {
		return "blank-edge";
	}
	if (ORPHAN_MARK.test(text)) {
		return "orphan-mark";
	}
	return text.normalize("NFC") === text ? undefined : "not-normalized";
}

export function line(text: string): Result<Line, LineRefusal> {
	const reason = lineRefusal(text);
	return reason === undefined
		? accept(assume<string, "Line">(text))
		: refuse(reason);
}

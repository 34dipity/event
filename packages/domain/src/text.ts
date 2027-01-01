import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";

export type Line = Brand<string, "Line">;

export type LineRefusal =
	| "empty"
	| "too-long"
	| "forbidden-character"
	| "outer-space"
	| "orphan-mark"
	| "blank"
	| "not-normalized";

const LONGEST_LINE_IN_CODE_POINTS = 200;
const CONTROLS = "\\p{Cc}\\p{Zl}\\p{Zp}\\p{Cs}\\p{Bidi_Control}";
const NEVER_TEXT = "\\p{Noncharacter_Code_Point}\\uFFFD";
const INVISIBLE = "\\u00AD\\u180E\\u200B\\u2060\\uFEFF\\u{E0000}-\\u{E007F}";
const FORBIDDEN = new RegExp(`[${CONTROLS}${NEVER_TEXT}${INVISIBLE}]`, "u");
const OUTER_SPACE = /^\s|\s$/u;
const ORPHAN_MARK = /^\p{M}|\p{Variation_Selector}{2}/u;
const VISIBLE = /[^\p{Default_Ignorable_Code_Point}\s\u2800]/u;

function tooLong(text: string): boolean {
	return (
		text.length > 2 * LONGEST_LINE_IN_CODE_POINTS ||
		Array.from(text).length > LONGEST_LINE_IN_CODE_POINTS
	);
}

function lineRefusal(text: string): LineRefusal | undefined {
	if (text === "") {
		return "empty";
	}
	if (tooLong(text)) {
		return "too-long";
	}
	if (FORBIDDEN.test(text)) {
		return "forbidden-character";
	}
	if (OUTER_SPACE.test(text)) {
		return "outer-space";
	}
	if (ORPHAN_MARK.test(text)) {
		return "orphan-mark";
	}
	if (!VISIBLE.test(text)) {
		return "blank";
	}
	return text.normalize("NFC") === text ? undefined : "not-normalized";
}

export function line(text: string): Result<Line, LineRefusal> {
	const reason = lineRefusal(text);
	return reason === undefined
		? accept(assume<string, "Line">(text))
		: refuse(reason);
}

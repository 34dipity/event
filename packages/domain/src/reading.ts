import { assume, type Brand } from "./brand.ts";

export type Reading = Brand<string, "Reading">;

const HIRAGANA = /^[\u3041-\u3096\u30FC]{1,200}$/;

export function reading(text: string): Reading | undefined {
	return HIRAGANA.test(text) ? assume<string, "Reading">(text) : undefined;
}

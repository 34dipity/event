import { assume, type Brand } from "./brand.ts";

export type OccurrenceKey = Brand<string, "OccurrenceKey">;

const KEY = /^[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])?$/;

export function occurrenceKey(text: string): OccurrenceKey | undefined {
	return KEY.test(text) ? assume<string, "OccurrenceKey">(text) : undefined;
}

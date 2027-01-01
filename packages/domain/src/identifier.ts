import { assume, type Brand } from "./brand.ts";

export type EventId = Brand<string, "EventId">;

const ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz";
const EVENT_ID_LENGTH = 12;
const EVENT_ID = new RegExp(`^[${ALPHABET}]{${EVENT_ID_LENGTH}}$`);

export function eventId(text: string): EventId | undefined {
	return EVENT_ID.test(text) ? assume<string, "EventId">(text) : undefined;
}

export function eventIdFrom(bytes: Uint8Array): EventId | undefined {
	if (bytes.length < EVENT_ID_LENGTH) {
		return undefined;
	}
	let text = "";
	for (const byte of bytes.subarray(0, EVENT_ID_LENGTH)) {
		text += ALPHABET.charAt(byte % ALPHABET.length);
	}
	return assume<string, "EventId">(text);
}

const WORDS = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;

export type SourceId = Brand<string, "SourceId">;

export function sourceId(text: string): SourceId | undefined {
	return WORDS.test(text) ? assume<string, "SourceId">(text) : undefined;
}

export type SeriesKey = Brand<string, "SeriesKey">;

export function seriesKey(text: string): SeriesKey | undefined {
	return WORDS.test(text) ? assume<string, "SeriesKey">(text) : undefined;
}

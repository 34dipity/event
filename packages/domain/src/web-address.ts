import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";

export type WebAddress = Brand<string, "WebAddress">;

export type WebAddressRefusal =
	| "too-long"
	| "forbidden-character"
	| "not-https"
	| "malformed-host"
	| "missing-path"
	| "forbidden-path-character"
	| "dot-segment";

const LONGEST_ADDRESS = 2000;
const NOT_PRINTABLE_ASCII = /[^\u0020-\u007E]/;
const SCHEME = "https://";
const LONGEST_HOST = 253;
const HOST =
	/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const FORBIDDEN_IN_PATH = /[ "#%<>?\\^`{}]/;
const DOT_SEGMENT = /\/\.{1,2}(?:\/|$)/;

function textRefusal(text: string): WebAddressRefusal | undefined {
	if (text.length > LONGEST_ADDRESS) {
		return "too-long";
	}
	if (NOT_PRINTABLE_ASCII.test(text)) {
		return "forbidden-character";
	}
	return text.startsWith(SCHEME) ? undefined : "not-https";
}

function hostRefusal(host: string): WebAddressRefusal | undefined {
	const known = host.length <= LONGEST_HOST && HOST.test(host);
	return known ? undefined : "malformed-host";
}

function pathRefusal(path: string): WebAddressRefusal | undefined {
	if (path === "") {
		return "missing-path";
	}
	if (FORBIDDEN_IN_PATH.test(path)) {
		return "forbidden-path-character";
	}
	return DOT_SEGMENT.test(path) ? "dot-segment" : undefined;
}

function partRefusal(text: string): WebAddressRefusal | undefined {
	const location = text.slice(SCHEME.length);
	const host = location.replace(/\/.*/, "");
	return hostRefusal(host) ?? pathRefusal(location.slice(host.length));
}

export function webAddress(
	text: string,
): Result<WebAddress, WebAddressRefusal> {
	const reason = textRefusal(text) ?? partRefusal(text);
	return reason === undefined
		? accept(assume<string, "WebAddress">(text))
		: refuse(reason);
}

import { addressParts } from "./address-parts.ts";
import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";

export type WebAddress = Brand<string, "WebAddress">;

export type WebAddressRefusal =
	| "too-long"
	| "forbidden-character"
	| "malformed-escape"
	| "not-https"
	| "credentials"
	| "malformed-host"
	| "malformed-port"
	| "missing-path"
	| "forbidden-path-character"
	| "dot-segment"
	| "forbidden-query-character"
	| "forbidden-fragment-character";

const LONGEST_ADDRESS = 2000;
const NOT_PRINTABLE_ASCII = /[^\u0020-\u007E]/;
const MALFORMED_ESCAPE = /%(?![0-9a-f]{2})/i;
const SCHEME = "https://";
const LONGEST_HOST = 253;
const HOST =
	/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const HIGHEST_PORT = 65_535;
const DEFAULT_PORT = 443;
const PORT = /^[1-9][0-9]*$/;
const FORBIDDEN_IN_PATH = /[ "<>\\^`{}]/;
const DOT_SEGMENT = /\/(?:\.|%2e){1,2}(?:\/|$)/i;
const FORBIDDEN_IN_QUERY = /[ "'<>]/;
const FORBIDDEN_IN_FRAGMENT = /[ "<>`]/;

function textRefusal(text: string): WebAddressRefusal | undefined {
	if (text.length > LONGEST_ADDRESS) {
		return "too-long";
	}
	if (NOT_PRINTABLE_ASCII.test(text)) {
		return "forbidden-character";
	}
	if (MALFORMED_ESCAPE.test(text)) {
		return "malformed-escape";
	}
	return text.startsWith(SCHEME) ? undefined : "not-https";
}

function hostRefusal(host: string): WebAddressRefusal | undefined {
	const known = host.length <= LONGEST_HOST && HOST.test(host);
	return known ? undefined : "malformed-host";
}

function isPort(digits: string): boolean {
	const port = Number(digits);
	return PORT.test(digits) && port <= HIGHEST_PORT && port !== DEFAULT_PORT;
}

function portRefusal(port: string): WebAddressRefusal | undefined {
	return port === "" || isPort(port.slice(1)) ? undefined : "malformed-port";
}

function authorityRefusal(authority: string): WebAddressRefusal | undefined {
	if (authority.includes("@")) {
		return "credentials";
	}
	const host = authority.replace(/:.*/, "");
	return hostRefusal(host) ?? portRefusal(authority.slice(host.length));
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

function queryRefusal(query: string): WebAddressRefusal | undefined {
	return FORBIDDEN_IN_QUERY.test(query)
		? "forbidden-query-character"
		: undefined;
}

function fragmentRefusal(fragment: string): WebAddressRefusal | undefined {
	return FORBIDDEN_IN_FRAGMENT.test(fragment)
		? "forbidden-fragment-character"
		: undefined;
}

function partRefusal(text: string): WebAddressRefusal | undefined {
	const { page, query, fragment } = addressParts(text);
	const location = page.slice(SCHEME.length);
	const authority = location.replace(/\/.*/, "");
	const path = location.slice(authority.length);
	const located = authorityRefusal(authority) ?? pathRefusal(path);
	return located ?? queryRefusal(query) ?? fragmentRefusal(fragment);
}

export function webAddress(
	text: string,
): Result<WebAddress, WebAddressRefusal> {
	const reason = textRefusal(text) ?? partRefusal(text);
	return reason === undefined
		? accept(assume<string, "WebAddress">(text))
		: refuse(reason);
}

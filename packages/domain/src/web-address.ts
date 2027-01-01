import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";

export type WebAddress = Brand<string, "WebAddress">;

export type WebAddressRefusal =
	"not-https" | "malformed-host" | "missing-path" | "forbidden-path-character";

const SCHEME = "https://";
const LONGEST_HOST = 253;
const HOST =
	/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const FORBIDDEN_IN_PATH = /[^/]/;

function hostRefusal(host: string): WebAddressRefusal | undefined {
	const known = host.length <= LONGEST_HOST && HOST.test(host);
	return known ? undefined : "malformed-host";
}

function pathRefusal(path: string): WebAddressRefusal | undefined {
	if (path === "") {
		return "missing-path";
	}
	return FORBIDDEN_IN_PATH.test(path) ? "forbidden-path-character" : undefined;
}

function partRefusal(text: string): WebAddressRefusal | undefined {
	const location = text.slice(SCHEME.length);
	const host = location.replace(/\/.*/, "");
	return hostRefusal(host) ?? pathRefusal(location.slice(host.length));
}

export function webAddress(
	text: string,
): Result<WebAddress, WebAddressRefusal> {
	const reason = text.startsWith(SCHEME) ? partRefusal(text) : "not-https";
	return reason === undefined
		? accept(assume<string, "WebAddress">(text))
		: refuse(reason);
}

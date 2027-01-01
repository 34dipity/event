import { addressParts } from "./address-parts.ts";
import { assume, type Brand } from "./brand.ts";
import type { WebAddress } from "./web-address.ts";

export type AddressKey = Brand<string, "AddressKey">;

const UNRESERVED = /[A-Za-z0-9._~-]/;
const ROUTE = /^#[/!]/;
const TRACKING_PARAMETERS: readonly string[] = [
	"utm_source",
	"utm_medium",
	"utm_campaign",
	"utm_term",
	"utm_content",
	"utm_id",
	"gclid",
	"dclid",
	"gbraid",
	"wbraid",
	"fbclid",
	"msclkid",
	"yclid",
	"twclid",
	"igshid",
	"mc_cid",
	"mc_eid",
	"_ga",
	"_gl",
];

function shortened(escaped: string): string {
	const sign = String.fromCharCode(Number.parseInt(escaped.slice(1), 16));
	return UNRESERVED.test(sign) ? sign : escaped.toUpperCase();
}

function identifies(parameter: string): boolean {
	const name = parameter.replace(/=.*/, "");
	return parameter !== "" && !TRACKING_PARAMETERS.includes(name);
}

export function addressKey(address: WebAddress): AddressKey {
	const decoded = address.replace(/%../g, shortened);
	const { page, query, fragment } = addressParts(decoded);
	const kept = query.slice(1).split("&").filter(identifies);
	const search = kept.length > 0 ? `?${kept.join("&")}` : "";
	const route = ROUTE.test(fragment) ? fragment : "";
	return assume<string, "AddressKey">(page + search + route);
}

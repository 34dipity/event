import { addressParts } from "./address-parts.ts";
import { assume, type Brand } from "./brand.ts";
import type { WebAddress } from "./web-address.ts";

export type AddressKey = Brand<string, "AddressKey">;

const UNRESERVED = /[A-Za-z0-9._~-]/;
const ROUTE = /^#[/!]/;

function shortened(escaped: string): string {
	const sign = String.fromCharCode(Number.parseInt(escaped.slice(1), 16));
	return UNRESERVED.test(sign) ? sign : escaped.toUpperCase();
}

export function addressKey(address: WebAddress): AddressKey {
	const decoded = address.replace(/%../g, shortened);
	const { page, query, fragment } = addressParts(decoded);
	const route = ROUTE.test(fragment) ? fragment : "";
	return assume<string, "AddressKey">(page + query + route);
}

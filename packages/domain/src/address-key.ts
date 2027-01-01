import { addressParts } from "./address-parts.ts";
import { assume, type Brand } from "./brand.ts";
import type { WebAddress } from "./web-address.ts";

export type AddressKey = Brand<string, "AddressKey">;

const ROUTE = /^#[/!]/;

export function addressKey(address: WebAddress): AddressKey {
	const { page, query, fragment } = addressParts(address);
	const route = ROUTE.test(fragment) ? fragment : "";
	return assume<string, "AddressKey">(page + query + route);
}

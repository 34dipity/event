interface AddressParts {
	readonly page: string;
	readonly query: string;
}

export function addressParts(address: string): AddressParts {
	const page = address.replace(/\?.*/, "");
	return { page, query: address.slice(page.length) };
}

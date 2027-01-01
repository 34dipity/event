interface AddressParts {
	readonly page: string;
	readonly query: string;
	readonly fragment: string;
}

export function addressParts(address: string): AddressParts {
	const page = address.replace(/[?#].*/, "");
	const resource = address.replace(/#.*/, "");
	const query = resource.slice(page.length);
	return { page, query, fragment: address.slice(resource.length) };
}

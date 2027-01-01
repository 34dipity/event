import { gzipSync } from "node:zlib";

const tags = /<(link|script)\b([^>]*)>/g;

function resourcePaths(document: string): string[] {
	const paths = new Set<string>();
	for (const [, name, attributes = ""] of document.matchAll(tags)) {
		const path = /\b(?:href|src)="([^"]+)"/.exec(attributes)?.[1];
		const fetched =
			name === "script" ||
			/\brel="(?:stylesheet|modulepreload)"/.test(attributes);
		if (path !== undefined && fetched) paths.add(path);
	}
	return [...paths];
}

async function compressedBytes(resource: URL): Promise<number> {
	const response = await fetch(resource);
	if (!response.ok) {
		throw new Error(`${resource.href} answered ${response.status}.`);
	}
	return gzipSync(new Uint8Array(await response.arrayBuffer())).byteLength;
}

/** The gzip size of a page with every style sheet and script that its markup names. */
export async function firstViewBytes(page: URL): Promise<number> {
	const document = await (await fetch(page)).text();
	const resources = resourcePaths(document).map((path) => new URL(path, page));
	const sizes = await Promise.all([page, ...resources].map(compressedBytes));
	return sizes.reduce((total, size) => total + size, 0);
}

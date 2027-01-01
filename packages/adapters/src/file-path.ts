declare const content: unique symbol;

export type FilePath<Content> = string & { readonly [content]: Content };

export interface NamedFile<Content> {
	readonly path: FilePath<Content>;
	readonly text: string;
}

async function digitsOf(bytes: BufferSource): Promise<string> {
	const hash = await crypto.subtle.digest("SHA-256", bytes);
	const digits = Array.from(new Uint8Array(hash), (byte) =>
		byte.toString(16).padStart(2, "0"),
	);
	return digits.join("");
}

export async function namedFile<Content>(
	start: string,
	held: Content,
): Promise<NamedFile<Content>> {
	const text = JSON.stringify(held);
	const digits = await digitsOf(new TextEncoder().encode(text));
	return { path: `${start}${digits}.json` as FilePath<Content>, text };
}

async function jsonIn(bytes: ArrayBuffer): Promise<unknown> {
	return JSON.parse(new TextDecoder().decode(bytes));
}

export function parsed(bytes: ArrayBuffer): Promise<unknown> {
	return jsonIn(bytes).catch(() => undefined);
}

export async function contentOf<Content>(
	path: FilePath<Content>,
	bytes: ArrayBuffer,
): Promise<Content | undefined> {
	const digits = await digitsOf(bytes);
	return path.endsWith(`${digits}.json`)
		? ((await parsed(bytes)) as Content | undefined)
		: undefined;
}

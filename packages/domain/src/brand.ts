declare const tag: unique symbol;

export type Brand<Base, Tag extends string> = Base & { readonly [tag]: Tag };

export function assume<Base, Tag extends string>(
	value: Base,
): Brand<Base, Tag> {
	return value as Brand<Base, Tag>;
}

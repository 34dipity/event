declare const tag: unique symbol;

declare class Sealed {
	protected readonly sealed: true;
}

export type Brand<Base, Tag extends string> = Base &
	Sealed & { readonly [tag]: Tag };

export function assume<Base, Tag extends string>(
	value: Base,
): Brand<Base, Tag> {
	return value as Brand<Base, Tag>;
}

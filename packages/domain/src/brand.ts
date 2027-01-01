declare const tag: unique symbol;

export type Brand<Base, Tag extends string> = Base & { readonly [tag]: Tag };

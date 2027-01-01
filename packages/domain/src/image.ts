import { assume, type Brand } from "./brand.ts";
import type { Licence } from "./licence.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Line } from "./text.ts";
import type { WebAddress } from "./web-address.ts";

const USES = [
	"list",
	"eventPage",
	"feeds",
	"structuredData",
	"dataset",
	"sitePreview",
] as const;

export type ImageUse = (typeof USES)[number];

interface PermissionFields {
	readonly kind: "permission";
	readonly uses: readonly ImageUse[];
}

export type Permission = Brand<PermissionFields, "Permission">;

export type PermissionRefusal = "no-use" | "use-repeated";

export function permission(
	uses: readonly ImageUse[],
): Result<Permission, PermissionRefusal> {
	const ordered = USES.filter((each) => uses.includes(each));
	if (ordered.length === 0) {
		return refuse("no-use");
	}
	if (ordered.length < uses.length) {
		return refuse("use-repeated");
	}
	const made: Permission = assume({ kind: "permission", uses: ordered });
	return accept(made);
}

export type ImageBasis =
	Licence | Permission | { readonly kind: "searchPreview" };

export function permittedUses(basis: ImageBasis): readonly ImageUse[] {
	if (basis.kind === "permission") {
		return basis.uses;
	}
	return basis.kind === "licence" ? USES : ["list", "eventPage"];
}

export interface ImageReference {
	readonly address: WebAddress;
	readonly credit: Line;
	readonly basis: ImageBasis;
}

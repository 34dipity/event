import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";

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

import type { Catalog } from "@event/application";
import { POINTER_PATH } from "./pointer.ts";
import { failed, type ReadFile, storedBytes } from "./stored-file.ts";

export function storedCatalog(read: ReadFile): Catalog {
	return {
		edition: async () => {
			const bytes = await storedBytes(read, POINTER_PATH);
			return bytes.ok ? failed("file-damaged", POINTER_PATH) : bytes;
		},
	};
}

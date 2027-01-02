import { createVar, globalStyle } from "@vanilla-extract/css";
import { token } from "./tokens.ts";
import { WIDE } from "./wide.ts";

const growing = `clamp(${token("space-8")}, 13.3333vi - 6rem, ${token("space-24")})`;
const columns = `${token("column-spine")} + ${token("space-16")} + ${token("column-main")}`;

export const margin = createVar();

globalStyle("body", {
	vars: {
		[margin]: `max(${token("space-4")}, (100% - ${token("column-main")}) / 2)`,
	},
	"@media": {
		[WIDE]: {
			vars: { [margin]: `max(${growing}, (100% - (${columns})) / 2)` },
		},
	},
});

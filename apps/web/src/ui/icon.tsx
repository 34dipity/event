import type { ReactElement } from "react";
import { icon } from "./icon.css.ts";

const PATHS = {
	"Arrow down": "M12 3V20M19 13L12 20L5 13",
	Coverage: "M2 14L12 19.5L22 14M12 3L22 8.5L12 14L2 8.5L12 3Z",
	"External link": "M10 4H4V20H20V14M20 11V4H13M20 4L10 14",
	Information:
		"M12 11V18M12 6V8.5M2 12C2 14.6522 3.05357 17.1957 4.92893 19.0711C6.8043 20.9464 9.34784 22 12 22C14.6522 22 17.1957 20.9464 19.0711 19.0711C20.9464 17.1957 22 14.6522 22 12C22 9.34784 20.9464 6.8043 19.0711 4.92893C17.1957 3.05357 14.6522 2 12 2C9.34784 2 6.8043 3.05357 4.92893 4.92893C3.05357 6.8043 2 9.34784 2 12Z",
	List: "M9 5H21M9 12H21M9 19H21M3 5H5M3 12H5M3 19H5",
	Reload:
		"M20 12C20.0102 13.8149 19.403 15.5793 18.2781 17.0036C17.1532 18.4279 15.5774 19.4273 13.8095 19.8378C12.0416 20.2483 10.1867 20.0454 8.5493 19.2626C6.9119 18.4797 5.58937 17.1633 4.79886 15.5296C4.00834 13.8959 3.79684 12.0419 4.19908 10.2721C4.60131 8.5023 5.59337 6.92188 7.01237 5.79032C8.43137 4.65877 10.193 4.04334 12.0079 4.0451C13.8228 4.04686 15.5832 4.6657 17 5.8M20 2V7.5H14.5",
};

/** An icon of the design beside a label, which alone speaks to assistive technology. */
export function Icon({
	name,
}: {
	readonly name: keyof typeof PATHS;
}): ReactElement {
	return (
		<svg
			aria-hidden="true"
			className={icon}
			fill="none"
			height="1.5rem"
			stroke="currentColor"
			strokeWidth="2"
			viewBox="0 0 24 24"
			width="1.5rem"
		>
			<path d={PATHS[name]} />
		</svg>
	);
}

import type { ReactElement } from "react";

const PATHS = {
	"Arrow down": "M12 3V20M19 13L12 20L5 13",
	Coverage: "M2 14L12 19.5L22 14M12 3L22 8.5L12 14L2 8.5L12 3Z",
	"External link": "M10 4H4V20H20V14M20 11V4H13M20 4L10 14",
	Information:
		"M12 11V18M12 6V8.5M2 12C2 14.6522 3.05357 17.1957 4.92893 19.0711C6.8043 20.9464 9.34784 22 12 22C14.6522 22 17.1957 20.9464 19.0711 19.0711C20.9464 17.1957 22 14.6522 22 12C22 9.34784 20.9464 6.8043 19.0711 4.92893C17.1957 3.05357 14.6522 2 12 2C9.34784 2 6.8043 3.05357 4.92893 4.92893C3.05357 6.8043 2 9.34784 2 12Z",
	List: "M9 5H21M9 12H21M9 19H21M3 5H5M3 12H5M3 19H5",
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

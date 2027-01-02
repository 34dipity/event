import type { ComponentProps, ReactElement } from "react";
import { Icon } from "./icon.tsx";

/** The one primary action of a page. */
export function Button({
	icon,
	onPress,
	children,
}: {
	readonly icon: ComponentProps<typeof Icon>["name"];
	readonly onPress: () => void;
	readonly children: string;
}): ReactElement {
	return (
		<button onClick={onPress} type="button">
			<Icon name={icon} />
			<span>{children}</span>
		</button>
	);
}

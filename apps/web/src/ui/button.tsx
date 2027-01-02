import type { ComponentProps, ReactElement } from "react";
import { primaryButton } from "./button.css.ts";
import { label } from "./control.css.ts";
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
		<button className={primaryButton} onClick={onPress} type="button">
			<Icon name={icon} />
			<span className={label}>{children}</span>
		</button>
	);
}

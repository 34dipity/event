import type { Browser, Page } from "playwright-core";
import { type ColorScheme, schemeColors } from "./scheme-colors.ts";

/** Describes what a control paints, and the box that it takes in the layout. */
const LOOK = `(control) => {
	const style = getComputedStyle(control);
	const rule = getComputedStyle(control.querySelector("span") ?? control, "::after");
	const parts = [
		style.color + " text",
		style.textDecorationLine === "underline" && "underline",
		style.borderWidth !== "0px" && style.borderColor + " border of " + style.borderWidth,
		rule.content !== "none" && rule.borderBottomColor + " rule of " + rule.borderBottomWidth,
		style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor + " surface",
		style.outlineStyle !== "none" && style.outlineColor + " outline of " + style.outlineWidth + " at " + style.outlineOffset,
		style.boxShadow !== "none" && "shadow of " + style.boxShadow,
	];
	return {
		paint: parts.filter(Boolean).join("; "),
		box: JSON.stringify(control.getBoundingClientRect()),
	};
}`;

interface Look {
	readonly paint: string;
	readonly box: string;
}

interface States {
	readonly rest: string;
	readonly focus: string;
	readonly hover: string;
	readonly pressed: string;
}

async function states(
	page: Page,
	control: string,
	visit: (page: Page) => Promise<unknown>,
	scheme: ColorScheme,
): Promise<States> {
	const names = schemeColors(scheme);
	const look = (): Promise<Look> =>
		page.evaluate(
			`(${LOOK})(document.querySelector(${JSON.stringify(control)}))`,
		);
	await visit(page);
	const rest = await look();
	const described = ({ paint, box }: Look): string =>
		paint.replaceAll(/rgb\([^)]*\)/g, (color) => names.get(color) ?? color) +
		(box === rest.box ? "" : "; moved");
	await page.focus(control);
	const focus = described(await look());
	await visit(page);
	await page.hover(control);
	const hover = described(await look());
	await page.mouse.down();
	const pressed = described(await look());
	return { rest: described(rest), focus, hover, pressed };
}

/** Reads each state of a control in both schemes, on the page that the visit opens. */
export async function looks(
	browser: Browser,
	control: string,
	visit: (page: Page) => Promise<unknown>,
): Promise<Record<ColorScheme, States>> {
	const read = async (colorScheme: ColorScheme): Promise<States> => {
		await using page = await browser.newPage({ colorScheme });
		return await states(page, control, visit, colorScheme);
	};
	return { light: await read("light"), dark: await read("dark") };
}

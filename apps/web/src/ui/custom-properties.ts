interface Dimension {
	readonly value: number;
	readonly unit: string;
}

interface TextStyle {
	readonly fontFamily: string;
	readonly fontSize: Dimension;
	readonly fontWeight: number;
	readonly lineHeight: number;
}

type TokenValue =
	{ readonly hex: string } | Dimension | TextStyle | readonly string[];

interface Token {
	readonly $value: TokenValue;
}

export interface TokenGroup {
	readonly [name: string]: TokenGroup | Token | string;
}

function size({ value, unit }: Dimension): string {
	return `${value}${unit}`;
}

function reference(path: string): string {
	return `var(--${path.slice(1, -1).replaceAll(".", "-")})`;
}

function familyName(name: string): string {
	return /^[a-z-]+$/.test(name) ? name : `"${name}"`;
}

function cssValue(value: TokenValue): string {
	if ("hex" in value) {
		return value.hex;
	}
	if ("unit" in value) {
		return size(value);
	}
	if ("fontSize" in value) {
		const { fontFamily, fontSize, fontWeight, lineHeight } = value;
		return `${fontWeight} ${size(fontSize)}/${lineHeight} ${reference(fontFamily)}`;
	}
	return value.map(familyName).join(", ");
}

function isToken(entry: TokenGroup | Token): entry is Token {
	return "$value" in entry;
}

/** Writes each token of a group as a custom property that its path names. */
export function customProperties(
	group: TokenGroup,
	path = "-",
): Record<string, string> {
	return Object.fromEntries(
		Object.entries(group).flatMap(([name, entry]) => {
			if (typeof entry === "string") {
				return [];
			}
			const property = `${path}-${name}`;
			return isToken(entry)
				? [[property, cssValue(entry.$value)]]
				: Object.entries(customProperties(entry, property));
		}),
	);
}

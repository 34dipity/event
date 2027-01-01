const LETTERS = new Set("abcdefghijklmnopqrstuvwxyz");
const LABEL_SIGNS = new Set("abcdefghijklmnopqrstuvwxyz0123456789-");
const HEX_DIGITS = new Set("0123456789abcdefABCDEF");

function labelsOf({ hostname }: URL): string[] {
	const name = hostname.endsWith(".") ? hostname.slice(0, -1) : hostname;
	return name.split(".");
}

function startsWithHexPair(text: string): boolean {
	return HEX_DIGITS.has(text.charAt(0)) && HEX_DIGITS.has(text.charAt(1));
}

export const SENTENCES: Readonly<Record<string, (url: URL) => boolean>> = {
	"The scheme is https.": ({ protocol }) => protocol === "https:",
	"No credentials stand in an address.": ({ username, password }) =>
		username + password === "",
	"A host has at least two labels.": (url) => labelsOf(url).length >= 2,
	"A label has letters, digits, and hyphens alone.": (url) =>
		Array.from(labelsOf(url).join("")).every((sign) => LABEL_SIGNS.has(sign)),
	"A label has 1 to 63 characters.": (url) =>
		labelsOf(url).every(({ length }) => length >= 1 && length <= 63),
	"No hyphen starts or ends a label.": (url) =>
		labelsOf(url).every((label) => !/^-|-$/.test(label)),
	"A host has at most 253 characters.": ({ hostname }) =>
		hostname.length <= 253,
	"The last label starts with a letter.": (url) =>
		LETTERS.has((labelsOf(url).at(-1) ?? "").charAt(0)),
	"No dot ends a host.": ({ hostname }) => !hostname.endsWith("."),
	"A port is at least 1.": ({ port }) => port !== "0",
	"A percent sign starts an escape of two hex digits.": ({ href }) =>
		href.split("%").slice(1).every(startsWithHexPair),
	"An address has at most 2,000 characters.": ({ href }) => href.length <= 2000,
};

export function brokenSentences(text: string): string[] | undefined {
	const url = URL.parse(text);
	return url?.href === text
		? Object.keys(SENTENCES).filter((rule) => !SENTENCES[rule]?.(url))
		: undefined;
}

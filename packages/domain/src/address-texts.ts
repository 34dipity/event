import { foldedText } from "./folded-text.ts";

interface AddressTexts {
	readonly rest: string;
	readonly starts: readonly string[];
}

const POSTAL_CODE = /^\d{3}-?\d{4}/;
const COUNTY = /^.{1,4}?郡/;

function cut({ rest, starts }: AddressTexts, name: string): AddressTexts {
	const start = rest.startsWith(name) ? rest : rest.replace(COUNTY, "");
	return start.startsWith(name)
		? { rest: start.slice(name.length), starts: [...starts, rest] }
		: { rest, starts };
}

export function addressTexts(
	address: string,
	areaNames: readonly string[],
): AddressTexts {
	const names = areaNames.map(foldedText);
	const whole = foldedText(address);
	const behindCode = whole.replace(POSTAL_CODE, "");
	const uncut = { rest: behindCode, starts: [whole] };
	const { rest, starts } = names.reduce(cut, uncut);
	const areas = names.map((_, level) => names.slice(level).join("") + rest);
	return { rest, starts: [...new Set([...areas, ...starts])] };
}

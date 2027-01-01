import { assume, type Brand } from "./brand.ts";

export type Area = Brand<string, "Area">;

const AREA = /^(?:0[1-9]|[1-3][0-9]|4[0-7])(?:[1-9][0-9]{2})?$/;

export function area(text: string): Area | undefined {
	return AREA.test(text) ? assume<string, "Area">(text) : undefined;
}

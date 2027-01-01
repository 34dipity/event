import { assume, type Brand } from "./brand.ts";

export type Yen = Brand<number, "Yen">;

const LARGEST_AMOUNT = 9_999_999;

function isAmount(value: number): boolean {
	return Number.isInteger(value) && value >= 0 && value <= LARGEST_AMOUNT;
}

export function yen(value: number): Yen | undefined {
	return isAmount(value) ? assume(value + 0) : undefined;
}

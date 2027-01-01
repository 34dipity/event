import { assume, type Brand } from "./brand.ts";
import { accept, type Result, refuse } from "./result.ts";

const VOCABULARY = [
	"cafe",
	"shop",
	"exhibition",
	"doujin",
	"festival",
	"trade-fair",
	"conference",
	"anime",
	"local",
] as const;

export type Category = (typeof VOCABULARY)[number];

export type Categories = Brand<
	readonly [Category, ...Category[]],
	"Categories"
>;

export type CategoriesRefusal =
	"no-category" | "too-many-categories" | "category-repeated";

const MOST_CATEGORIES = 3;

export function categories(
	list: readonly Category[],
): Result<Categories, CategoriesRefusal> {
	const [first, ...others] = VOCABULARY.filter((each) => list.includes(each));
	if (first === undefined) {
		return refuse("no-category");
	}
	if (list.length > MOST_CATEGORIES) {
		return refuse("too-many-categories");
	}
	if (others.length + 1 < list.length) {
		return refuse("category-repeated");
	}
	const made: Categories = assume([first, ...others]);
	return accept(made);
}

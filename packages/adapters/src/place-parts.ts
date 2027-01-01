import type { Attendance, NamedArea, Row } from "@event/domain";

export interface PlaceParts {
	readonly name: string;
	readonly area: string;
}

function bracketText(areas: readonly NamedArea[]): string {
	const names = areas
		.filter((_, place) => place === 0 || place === areas.length - 1)
		.map(({ name }) => name)
		.join("");
	return names === "" ? "" : `（${names}）`;
}

const AFTER_AREA: Readonly<Record<Attendance["mode"], string>> = {
	onsite: "",
	online: "",
	mixed: "と配信",
};

export function placeParts({
	attendance,
	areas,
}: Pick<Row, "attendance" | "areas">): PlaceParts {
	const { mode } = attendance;
	return {
		name: mode === "online" ? "オンライン" : attendance.venue.name,
		area: `${bracketText(areas)}${AFTER_AREA[mode]}`,
	};
}

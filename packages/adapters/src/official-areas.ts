import {
	type Area,
	type AreaTable,
	type AreaTableRefusal,
	area,
	areaTable,
	type Result,
} from "@event/domain";
import {
	type Entry,
	type FormRefusal,
	type ListProblem,
	readEntries,
	refusedAt,
} from "./official-list.ts";
import { refusedLine } from "./refused-line.ts";

type AreaListRefusal = FormRefusal | "not-a-code" | AreaTableRefusal;

const FORM = {
	header: "code,name",
	keyIn: area,
	keyRefusal: "not-a-code",
} as const;

const CARRIES_OTHERS = {
	"prefecture-missing": ({ key }: Entry<Area>) => key.length === 2,
	"city-missing": ({ key, name }: Entry<Area>) =>
		key.length === 2 || !name.endsWith("区"),
};

function carriersFirst(
	entries: readonly Entry<Area>[],
	carriesOthers: (entry: Entry<Area>) => boolean,
): readonly Entry<Area>[] {
	const carried = entries.filter((entry) => !carriesOthers(entry));
	return [...entries.filter(carriesOthers), ...carried];
}

function tableOf(
	entries: readonly Entry<Area>[],
): Result<AreaTable, AreaTableRefusal> {
	return areaTable(entries.map(({ key, name }) => ({ area: key, name })));
}

export function readAreaTable(
	text: string,
): Result<AreaTable, ListProblem<AreaListRefusal>> {
	const read = readEntries(text, FORM);
	if (!read.ok) {
		return read;
	}
	const entries = read.value;
	const made = tableOf(entries);
	if (made.ok) {
		return made;
	}
	const { reason } = made;
	const order =
		reason === "area-repeated"
			? entries
			: carriersFirst(entries, CARRIES_OTHERS[reason]);
	return refusedAt(refusedLine(reason, order, tableOf), reason);
}

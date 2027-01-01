import { type EventRecord, instant } from "@event/domain";
import { sampleAreas } from "@event/samples";
import * as application from "../src/index.ts";
import { accepted, known } from "./checked.ts";

export function contentOf(
	records: readonly EventRecord[],
): application.EditionContent {
	const nineOnNewYearsDay = known(instant(1_798_761_600_000));
	return accepted(
		application.editionContent(records, sampleAreas(), nineOnNewYearsDay),
	);
}

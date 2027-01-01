import type { BookingMarker } from "@event/domain";

const MARKERS: Readonly<Record<BookingMarker, string>> = {
	required: "要予約",
	requiredOnSomeDays: "一部要予約",
	offered: "予約あり",
};

export function bookingMarkerText(marker: BookingMarker): string {
	return MARKERS[marker];
}

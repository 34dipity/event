export const SITE_PARTS = [
	{ part: "events", address: "/", label: "イベント" },
] as const;

export type SitePart = (typeof SITE_PARTS)[number]["part"];

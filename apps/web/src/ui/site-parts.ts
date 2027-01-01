export const SITE_PARTS = [
	{ part: "events", address: "/", label: "イベント" },
	{ part: "coverage", address: "/coverage", label: "収録範囲" },
	{ part: "about", address: "/about", label: "サイトについて" },
] as const;

export type SitePart = (typeof SITE_PARTS)[number]["part"];

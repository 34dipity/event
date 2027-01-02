export const SITE_PARTS = [
	{ part: "events", address: "/", icon: "List", label: "イベント" },
	{
		part: "coverage",
		address: "/coverage",
		icon: "Coverage",
		label: "収録範囲",
	},
	{
		part: "about",
		address: "/about",
		icon: "Information",
		label: "サイトについて",
	},
] as const;

export type SitePart = (typeof SITE_PARTS)[number]["part"];

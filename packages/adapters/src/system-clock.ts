import type { Clock } from "@event/application";
import { instant } from "@event/domain";

export const systemClock: Clock = {
	now: () => {
		const now = instant(Date.now());
		if (now === undefined) {
			throw new RangeError("The host clock is outside the supported range.");
		}
		return now;
	},
};

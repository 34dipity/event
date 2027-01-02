import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, moment, period, span } from "./schedule-values.ts";
import { lasting, once } from "./view-values.ts";

test("momentsMovedFrom keeps the earlier moments with another start", () => {
	ok("momentsMovedFrom" in domain);
	const show = once(20_828, {
		start: at(13),
		status: "rescheduled",
		previous: [
			moment(20_820),
			moment(20_827, 37),
			moment(20_827, 36),
			moment(20_828),
			moment(20_828, 11),
			moment(20_829, 13),
		],
	});
	deepStrictEqual(domain.momentsMovedFrom(show), [
		moment(20_820),
		moment(20_827, 36),
		moment(20_828, 11),
		moment(20_829, 13),
	]);
});

test("momentsMovedFrom judges a show without a start by its day", () => {
	ok("momentsMovedFrom" in domain);
	const previous = [moment(20_827), moment(20_829, 13), moment(20_828, 13)];
	const show = once(20_828, { status: "postponed", previous });
	const moved = [moment(20_827), moment(20_829, 13)];
	deepStrictEqual(domain.momentsMovedFrom(show), moved);
	const unmoved = once(20_828, { previous: [moment(20_828, 13)] });
	deepStrictEqual(domain.momentsMovedFrom(unmoved), []);
	deepStrictEqual(domain.momentsMovedFrom(once(20_828)), []);
});

test("periodsMovedFrom keeps the earlier periods with another start", () => {
	ok("periodsMovedFrom" in domain);
	const run = lasting(span(20_830, 20_849), {
		status: "rescheduled",
		previous: [
			period(20_810, 20_819),
			period(20_830),
			period(undefined, 20_829),
			period(undefined, 20_830),
			period(20_831),
			period(20_829, 20_849),
			period(20_830, 20_840),
		],
	});
	deepStrictEqual(domain.periodsMovedFrom(run), [
		period(20_810, 20_819),
		period(undefined, 20_829),
		period(20_831),
		period(20_829, 20_849),
	]);
	const longer = { previous: [period(20_830, 20_860)] };
	const shortened = lasting(span(20_830, 20_849), longer);
	deepStrictEqual(domain.periodsMovedFrom(shortened), []);
});

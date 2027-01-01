import {
	type Arbitrary,
	array,
	constantFrom,
	domain as hostName,
	integer,
	oneof,
	string,
	tuple,
} from "fast-check";

const SIGNS = ["/", ".", "..", "?", "#", "&", "=", "!", "_ga", "utm%5Fid"];
const DIGITS = Array.from("0123456789abcdefABCDEF");

const hosts = oneof(
	hostName().filter((host) => host.length <= 253),
	string({ unit: constantFrom("冬", "市", "é", "a"), minLength: 1 }).map(
		(label) => `${label}.example`,
	),
);
const ports = integer({ min: 1, max: 65_535 });
const escapes = string({
	unit: constantFrom(...DIGITS),
	minLength: 2,
	maxLength: 2,
}).map((digits) => `%${digits}`);
const texts = string({ unit: "binary" }).map((text) =>
	text.replaceAll("%", "%25"),
);
const rests = array(oneof(constantFrom(...SIGNS), escapes, texts), {
	size: "medium",
});

export const serializedAddresses: Arbitrary<string> = tuple(
	hosts,
	ports,
	rests,
).map(
	([host, port, rest]) =>
		new URL(`https://${host}:${port}/${rest.join("")}`).href,
);

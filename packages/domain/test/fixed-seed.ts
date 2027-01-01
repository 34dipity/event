import { configureGlobal } from "fast-check";

const { PROPERTY_SEED = "20270101" } = process.env;

configureGlobal({ seed: Number(PROPERTY_SEED), endOnFailure: true });

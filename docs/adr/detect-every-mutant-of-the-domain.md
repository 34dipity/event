---
date: 2027-01-02
---

# Detect every mutant of the domain

## Status

Proposed.

## Context

The domain decides what every page, feed, and catalog file states.
Its tests can pass and still miss a broken rule.
A [mutation campaign](https://stryker-mutator.io/docs/) plants one defect at a time and runs the tests on it.

## Decision

StrykerJS mutates every file of the domain when a change touches the domain, its tests, or the tools.
The hosted check passes only when a test fails on each mutant.
An undetected mutant gets the missing test.
When no input can show a difference, the code changes until the mutant disappears.
A mutant that ends in a timeout or an error fails the check too.
The project keeps no list of accepted mutants.

## Alternatives

A campaign before each release reports a gap long after the change that opened it.
A threshold below 100 percent hides each survivor.

## Consequences

Some code takes another form, such as a list of days instead of a counting loop.
The hosted check of a domain change takes longer.

## Confirmation

The report check rejects a survivor, a timeout, and logic without a mutant.
Reconsider when a campaign takes more than five minutes on the hosted runner.

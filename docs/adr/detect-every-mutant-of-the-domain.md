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

StrykerJS mutates every file of the domain before each release and on demand.
A release passes only when a test fails on each mutant.
An undetected mutant gets the missing test.
When no input can show a difference, the code changes until the mutant disappears.
A mutant that ends in a timeout or an error fails the campaign too.
The project keeps no list of accepted mutants.

## Alternatives

A hosted campaign on each pull request reports a gap at once, but the hosted run then takes four times as long.
A threshold below 100 percent hides each survivor.

## Consequences

Some code takes another form, such as a list of days instead of a counting loop.
A gap can enter the default branch and hold the next release.

## Confirmation

The report check rejects a survivor, a timeout, and logic without a mutant.
Reconsider when a campaign takes more than five minutes.

---
date: 2027-01-02
---

# Detect every mutant of the packages

## Status

Proposed.

## Context

The packages decide what every page, feed, and catalog file states.
Their tests can pass and still miss a broken rule.
A [mutation campaign](https://stryker-mutator.io/docs/) plants one defect at a time and runs the tests on it.

## Decision

Before each release and on demand, StrykerJS mutates every package file except the samples.
The tests of a package alone judge its mutants.
A release needs a failing test for each mutant.
An undetected mutant gets the missing test.
When no input shows a difference, the code changes until the mutant disappears.
A mutant that ends in a timeout or an error fails the campaign too.
The project keeps no list of accepted mutants.

## Alternatives

A hosted campaign on each pull request reports a gap at once but quadruples the hosted run.
A threshold below 100 percent hides each survivor.

## Consequences

Some code takes another form, such as a list of days instead of a counting loop.
A gap can enter the default branch and hold the next release.

## Confirmation

The report check rejects a survivor, a timeout, and logic without a mutant.
Reconsider when a campaign takes more than five minutes.

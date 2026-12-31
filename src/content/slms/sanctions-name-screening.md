---
slug: sanctions-name-screening
name: Sanctions Name Screening
task: Name variant → sanctions list match / no match
accuracy: Not yet measured
gpu: "Target: 6GB (Q4_K_M)"
status: COMING SOON
industry:
  - Banking
  - Fintech
  - Trade Compliance
description: Planned fine-tuned SLM that fuzzy-matches names against sanctions lists, handling initials, transliterations, typos, and partial matches.
category: Name & entity matching
started: 2026-12-31
---

## Planned

This model is planned, not built. Nothing on this page is a
measurement yet.

## What it will do

Given a name, the model judges whether it matches an entry on a
sanctions list — handling variants such as initials, word order,
transliterations, and typos.

Built on an open-weight model, planned to run on-prem.

## Why an SLM fits

Name matching is a language understanding task: the model learns
what "the same person, written differently" means in context, so
it generalizes to new list entries instead of memorizing names.

## Planned training data

OFAC, EU, and UN sanctions lists — public, government sources.

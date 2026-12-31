---
slug: adverse-event-meddra
name: Adverse Event → MedDRA Coding
task: Clinical description → MedDRA terms
accuracy: Not yet measured
gpu: "Target: 6GB (Q4_K_M)"
status: COMING SOON
industry:
  - Pharma
  - Healthcare
description: Planned fine-tuned SLM that maps free-text clinical descriptions of adverse events to standardized MedDRA terms, by semantic meaning rather than arbitrary IDs.
category: Structured extraction
started: 2026-12-31
---

## Planned

This model is planned, not built. Nothing on this page is a
measurement yet.

## What it will do

Given a free-text clinical description — "patient experienced
nausea and vomiting" — the model returns the corresponding MedDRA
terms ("Nausea", "Vomiting").

Built on an open-weight model, planned to run on-prem.

## Why an SLM fits

The mapping is based on meaning: clinical words *mean* the MedDRA
terms. The model learns the relationship between clinical language
and medical terminology, which generalizes to unseen adverse
events.

## Planned training data

FDA FAERS reports and the MedDRA dictionary, both public.

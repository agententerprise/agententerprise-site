---
slug: drug-label-safety-data
name: Drug Label → Structured Safety Data
task: Drug label text → warnings, contraindications, dosage, side effects
accuracy: Not yet measured
gpu: "Target: 6GB (Q4_K_M)"
status: COMING SOON
industry:
  - Pharma
  - Healthcare
description: Planned fine-tuned SLM that extracts structured safety fields — warnings, contraindications, side effects, dosage — from drug label text.
category: Structured extraction
started: 2026-12-31
---

## Planned

This model is planned, not built. Nothing on this page is a
measurement yet.

## What it will do

Given a drug label, the model returns structured fields:
warnings, contraindications, side effects, and dosage.

Built on an open-weight model, planned to run on-prem.

## Why an SLM fits

FDA requires standardized sections in drug labels, so the language
patterns are consistent across labels and generalize to new ones.

## Planned training data

DailyMed — 138K labels in SPL format, public.

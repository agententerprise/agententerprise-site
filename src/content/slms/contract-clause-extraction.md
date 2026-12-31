---
slug: contract-clause-extraction
name: Contract Clause Extraction
task: Contract text → clause types and locations
accuracy: Not yet measured
gpu: "Target: 6GB (Q4_K_M)"
status: COMING SOON
industry:
  - Legal
  - Enterprise
description: Planned fine-tuned SLM that identifies and classifies clauses in contracts — indemnification, limitation of liability, termination rights — from legal prose.
category: Structured extraction
started: 2026-12-31
---

## Planned

This model is planned, not built. Nothing on this page is a
measurement yet.

## What it will do

Given contract text, the model returns the clause types present
and where they appear — indemnification, limitation of liability,
termination rights, and similar.

Built on an open-weight model, planned to run on-prem.

## Why an SLM fits

Legal language has consistent patterns across contracts. The model
learns what clause language looks like, which generalizes to
unseen contracts.

## Planned training data

CUAD — 510 contracts with 13K annotations, CC BY 4.0.

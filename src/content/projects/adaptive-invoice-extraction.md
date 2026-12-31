---
name: "Adaptive Invoice Extraction"
description: "A vision model that writes its own deterministic extractor per invoice layout — proven correct by reconciliation, not hope."
tags: ["Qwen2.5-VL 3B", "planned", "vision", "invoice-processing", "extraction"]
link: "https://agententerprise.github.io"
startDate: "2027-02-01"
---

## What it does

A vision model (Qwen2.5-VL 3B) looks at an invoice and writes a
deterministic extractor for that layout. The extractor runs on later
invoices of the same layout. A reconciliation step checks the extracted
values against the invoice. If the check fails, the model writes a new
extractor.

One model for every layout is never right for any specific layout.
Rule-based extractors break when a layout changes. This approach
adapts, and the result is code you can inspect and test — not a
black box.

## Status

**COMING SOON** — In planning phase. Expected Q3 2027.

## Technical details

**Model:** Qwen2.5-VL 3B (vision-language model)

**Inference:** llama.cpp

**Deployment:** On-premises, 8GB GPU

## Who it is for

Accounts payable, invoice processing, financial operations, and
automation teams.

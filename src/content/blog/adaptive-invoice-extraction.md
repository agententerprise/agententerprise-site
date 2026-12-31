---
title: "Adaptive Invoice Extraction"
description: "A vision model that writes its own deterministic extractor per invoice layout — proven correct by reconciliation, not hope."
date: 2026-11-27
authors:
  - avinash
tags:
  - invoice-processing
  - vision-model
  - extraction
  - fine-tuning
  - llm
featured: false
draft: true
---

## The problem

Every vendor formats invoices differently. One model for all invoices
is never right for any specific layout. Rule-based extractors break
when a layout changes.

## What we are building

A vision model (Qwen2.5-VL 3B) that analyzes an invoice layout,
identifies the key fields (vendor, date, amount, line items), and
writes a deterministic extractor for that layout. A reconciliation
step checks the extracted data against the original invoice. When the
layout changes, the model writes a new extractor.

The extractor is code, not a black box. It is fast and repeatable, and
it can be inspected and tested. The model writes the logic once; later
invoices of the same layout run without inference.

## Status

**COMING SOON** — In development. Expected Q3 2027.

## How it works

1. The vision model analyzes the invoice layout.
2. The model writes Python extractor code for that layout.
3. The extractor runs on the invoice and extracts the data.
4. A reconciliation step validates the extraction.
5. If validation fails, the model writes a new extractor.

## Technical details

**Model:** Qwen2.5-VL 3B (vision model)

**Inference:** llama.cpp

**Deployment:** On-premises, 8GB GPU

## Repository

[View source code on GitHub →](https://github.com/agententerprise/adaptive-invoice-extraction)

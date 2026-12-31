---
name: "VOC Coatings Compliance"
description: "Jurisdiction-aware VOC limits for coatings formulations — CA, EU, US, Canada. Pass/fail per market, with the exact calculation."
tags: ["Qwen3 4B", "planned", "compliance", "VOC", "coatings"]
link: "https://agententerprise.github.io"
startDate: "2026-12-01"
---

## What it does

A fine-tuned Qwen3 4B model takes a coatings formulation and returns a
pass/fail result for each market — California, EU, US federal, and
Canada — with the exact VOC calculation and the components driving the
result.

Today teams check each formulation against each jurisdiction by hand.
The rules differ per market, and a manual check is slow and easy to
get wrong. One model checks all four markets and shows the math.

## Status

**COMING SOON** — In planning phase. Expected Q1 2027.

## Technical details

**Model:** Qwen3 4B (fine-tuned)

**Inference:** llama.cpp

**Deployment:** On-premises, 6GB GPU

**Data sources:** EPA VOC regulations, California CARB rules, the EU
VOC Directive, and Canadian EPA guidelines.

## Who it is for

Coatings manufacturers, formulation chemists, compliance teams, and
quality control.

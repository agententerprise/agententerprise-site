---
title: "VOC Coatings Compliance"
description: "Jurisdiction-aware VOC limits for coatings formulations — CA, EU, US, Canada. Pass/fail per market, with the exact calculation."
date: 2026-11-27
authors:
  - avinash
tags:
  - compliance
  - voc
  - coatings
  - fine-tuning
  - llm
featured: false
draft: true
---

## The problem

Coatings manufacturers must keep formulations within VOC (Volatile
Organic Compound) limits in every market they sell to. California,
the EU, US federal rules, and Canada each have different limits.
Today, teams check each formulation against each jurisdiction by
hand. The work is slow, and a manual check is easy to get wrong.

## What we are building

A fine-tuned Qwen3 4B model that takes a coatings formulation and
returns a pass/fail result for each jurisdiction — California, EU,
US federal, Canada — with the exact VOC calculation and the
components driving the result.

The model runs on llama.cpp, fully on-prem. One model checks all
four markets, and it shows the math instead of just a verdict.

## Status

**COMING SOON** — In development. Expected Q1 2027.

## Technical details

**Model:** Qwen3 4B (fine-tuned)

**Inference:** llama.cpp

**Deployment:** On-premises, 6GB GPU

**Data sources:** EPA VOC regulations, California CARB rules, the EU
VOC Directive, and Canadian EPA guidelines.

## Repository

[View source code on GitHub →](https://github.com/agententerprise/voc-coatings-compliance)

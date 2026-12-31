---
title: "PSR Unified Customer Resolution"
description: "Cross-sector entity resolution for vulnerable-customer registers — who is who, across energy, water, and telecom, in real time."
date: 2026-11-27
authors:
  - avinash
tags:
  - entity-resolution
  - psr
  - customer-data
  - fine-tuning
  - llm
featured: false
draft: true
---

## The problem

Energy, water, and telecom providers all keep vulnerable-customer
registers (PCG — Protection of Critical Groups). The registers are
siloed. A customer flagged as vulnerable in one sector may not be
flagged in another. Checking one database does not answer the
question.

Providers must offer PCG protections to vulnerable customers. Missing
a match means missing a compliance obligation.

## What we are building

A fine-tuned Qwen3 4B model that matches customers across the energy,
water, and telecom registers in real time. It returns a confidence
score for each match and handles name variants: misspellings,
abbreviations, different formats.

The model runs on llama.cpp, fully on-prem. One model checks all
three registers instead of three separate matching processes.

## Status

**COMING SOON** — In development. Expected Q2 2027.

## Technical details

**Model:** Qwen3 4B (fine-tuned)

**Inference:** llama.cpp

**Deployment:** On-premises, 6GB GPU

**Data sources:** energy, water, and telecom PCG registers, plus
synthetic customer data for training.

## Repository

[View source code on GitHub →](https://github.com/agententerprise/psr-customer-resolution)

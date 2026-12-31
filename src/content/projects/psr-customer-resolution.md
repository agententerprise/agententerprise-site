---
name: "PSR Unified Customer Resolution"
description: "Cross-sector entity resolution for vulnerable-customer registers — who is who, across energy, water, and telecom, in real time."
tags: ["Qwen3 4B", "planned", "entity-resolution", "customer-data"]
link: "https://agententerprise.github.io"
startDate: "2027-01-01"
---

## What it does

Energy, water, and telecom providers keep separate registers of
vulnerable customers (PCG — Protection of Critical Groups). A customer
flagged as vulnerable in one sector may not be flagged in another.
This model matches customers across all three registers in real time
and returns a confidence score for each match.

It also handles name variants: misspellings, abbreviations, different
formats. One model checks all three registers instead of three
separate matching processes.

## Status

**COMING SOON** — In planning phase. Expected Q2 2027.

## Technical details

**Model:** Qwen3 4B (fine-tuned)

**Inference:** llama.cpp

**Deployment:** On-premises, 6GB GPU

**Data sources:** energy, water, and telecom PCG registers, plus
synthetic customer data for training.

## Who it is for

Utility companies, customer service teams, data management, and
compliance and reporting.

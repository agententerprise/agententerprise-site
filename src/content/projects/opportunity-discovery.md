---
name: "Opportunity Discovery"
description: "Point a fine-tuned model at a client's tickets and logs — it surfaces the recurring pain and ranks the use cases worth building."
tags: ["Qwen3 4B", "planned", "discovery", "use-case-identification"]
link: "https://agententerprise.github.io"
startDate: "2027-03-01"
---

## What it does

A fine-tuned Qwen3 4B model reads a client's support tickets, system
logs, and customer feedback. It finds the problems that come up again
and again, ranks candidate use cases by frequency, impact, and
feasibility, and returns a prioritized list with the evidence behind
each one.

Today, pre-sales teams spend weeks doing this by hand. The model does
the same pass in hours, and applies the same criteria to every client.

## Status

**COMING SOON** — In planning phase. Expected Q4 2027.

## Technical details

**Model:** Qwen3 4B (fine-tuned)

**Inference:** llama.cpp

**Deployment:** On-premises, 6GB GPU

**Input:** support tickets (CSV, JSON), system logs (text, JSON),
customer feedback (text, survey data).

**Output:** prioritized use cases, with frequency and impact scores
and supporting evidence.

## Who it is for

Product teams, customer support, operations, and strategy and
planning.

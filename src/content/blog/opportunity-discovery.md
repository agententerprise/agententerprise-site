---
title: "Opportunity Discovery"
description: "Point a fine-tuned model at a client's tickets and logs — it surfaces the recurring pain and ranks the use cases worth building."
date: 2026-11-27
authors:
  - avinash
tags:
  - opportunity-discovery
  - use-case-identification
  - fine-tuning
  - llm
featured: false
draft: true
---

## The problem

Enterprises have support tickets, system logs, and customer feedback,
but they do not know what to build next. Pre-sales teams spend weeks
reading this data by hand to find use cases for AI. The work is slow,
and different people reach different conclusions.

## What we are building

A fine-tuned Qwen3 4B model that reads a client's tickets, logs, and
feedback. It finds the problems that come up again and again, ranks
candidate use cases by frequency, impact, and feasibility, and returns
a prioritized list with the evidence behind each one.

The model runs on llama.cpp, fully on-prem. It applies the same
criteria to every client, and every recommendation comes with the
tickets and logs that support it.

## Status

**COMING SOON** — In development. Expected Q4 2027.

## Technical details

**Model:** Qwen3 4B (fine-tuned)

**Inference:** llama.cpp

**Deployment:** On-premises, 6GB GPU

**Input:** support tickets (CSV, JSON), system logs (text, JSON),
customer feedback (text, survey data).

**Output:** prioritized list of use cases, with frequency and impact
scores and supporting evidence.

## Repository

[View source code on GitHub →](https://github.com/agententerprise/opportunity-discovery)

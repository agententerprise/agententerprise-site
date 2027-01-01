---
title: "Chemical ID Resolver: Fine-Tuned SLM"
description: "A fine-tuned small language model (SLM) that resolves chemical names to EC/CAS identifiers — the first step in REACH compliance, fully on-prem"
date: 2026-11-27
authors:
  - avinash
tags:
  - compliance
  - reach
  - fine-tuning
  - llm
featured: true
draft: true
---

## The problem

REACH (Registration, Evaluation, Authorisation and Restriction of
Chemicals) compliance means identifying every substance in a product
and mapping it to the right regulatory identifiers: EC numbers, CAS
numbers, SVHC listings, authorisation entries, restrictions.

Most teams do this by hand. A compliance officer opens a
spreadsheet, types a chemical name into a database, copies the
result, and repeats it 500 times. Across 50 product formulations
that is a week of copy-paste. It is also error-prone. "Acetone" is
easy. "Ammonium selenite" or "Cadmium chloride rubidium" needs
cross-checking, and a wrong number is a compliance gap.

## What this is

A fine-tuned 4B model that takes a chemical name and returns the EC
number, CAS number, and a confidence score, in under a second. It
runs on a single GPU in your own data center. No cloud API call. No
per-token billing. No data leaves your building.

Type in "Ammonium selenite." Get back `EC: 231-983-6, CAS: 7783-19-9,
confidence: high.` Then move to the next substance.

The model is a Qwen3 4B, fine-tuned on 7,450 substance-to-identifier
mappings. It runs on llama.cpp, needs about 6GB of GPU memory, and
exposes a standard OpenAI-compatible API, so it drops into existing
workflows.

## What this changes

**Speed.** What took an afternoon now takes minutes. A team can
screen a whole product portfolio in the time it used to take to check
one formulation.

**Consistency.** The model gives the same answer every time for the
same input. No fatigue, no typos, no "I think it was 231-983-6."

**Cost.** No API fees. The model runs on hardware the team already
owns. Checking one more substance costs nothing extra.

**Control.** Product formulations and ingredient lists stay on the
team's own infrastructure. For regulated industries that is a
requirement, not a preference.

## What it is not

It is not a replacement for a regulatory expert. The model identifies
identifiers; a human makes the compliance call. It is not a database.
It was trained on a specific set of mappings, and it says so when it
does not know something. For a substance it was never trained on, it
returns a low confidence score or abstains.

Think of it as a fast, consistent first pass. The compliance officer
still reviews — but reviews a pre-filled form, not a blank
spreadsheet.

## Where it fits

REACH compliance is where this started. The same approach applies to
VOC limits, ingredient restrictions, customer entity resolution, and
invoice extraction: any workflow where the task is well defined, the
data is structured, and the volume is high.

## Try it

The model, training data, and inference setup are in the [GitHub
repository](https://github.com/agententerprise/chemical-resolver-finetuned-slm).
Clone it, load the model, point your API client at it. It is a 4B
model on a 6GB GPU. If you can run llama.cpp, you can run this.

**Model:** [REACH-4B-LoRA-Merged](https://huggingface.co/agententerprise/reach-4b-lora-merged)

**Training data sources:**

- [ECHA IUCLID Public REST API](https://iuclid6.echa.europa.eu/public-api)
- [PubChem PUG REST API Documentation](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest)
- [CAS Registry Index](https://commonchemistry.cas.org/)

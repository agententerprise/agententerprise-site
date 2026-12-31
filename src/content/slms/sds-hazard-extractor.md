---
slug: sds-hazard-extractor
name: SDS Hazard Extractor
task: SDS Section 2 text → signal word, H-codes, P-codes, CAS numbers
accuracy: H-code F1 0.860, CAS exact 1.00 (hybrid, 20-doc eval)
gpu: 6GB (Q4_K_M)
status: LIVE
industry:
  - Chemicals
  - Pharma
  - EHS
description: Fine-tuned open-weight Gemma 3 4B that reads Safety Data Sheet hazard sections and returns structured JSON — signal word, H-codes, P-codes, and CAS numbers. Masked LoRA training, merged and quantized to Q4_K_M. Runs on a consumer GPU, on-prem.
category: Structured extraction
started: 2026-12-31
---

## What it does

Given the hazard section (Section 2) of a Safety Data Sheet, the model
returns structured JSON:

```
Input:  Section 2 text of an SDS page
Output: {
  "signal_word": "Danger",
  "h_codes": ["H225", "H302", "H315"],
  "p_codes": ["P210", "P305+P351+P338"],
  "cas_numbers": ["64-17-5", "7732-18-5"]
}
```

It is an extraction model, not a chatbot. It maps text that is already
on the page to the GHS code system — signal word, hazard statements,
precautionary statements, and the substance identity.

## How it fits together

The production path is a hybrid, not the model alone:

1. **Model** — reads Section 2 and predicts the signal word, H-codes,
   and P-codes.
2. **Regex** — recovers CAS numbers from Section 3 (identification).
   The model is unreliable at writing CAS digits exactly, so a
   deterministic rule does that one job instead.
3. **Validation** — every code is checked against the GHS ranges
   (H200–H599, P100–P503, signal word is "Danger", "Warning", or none).

## Performance

Measured on a held-out set of 20 SDS documents, hybrid pipeline:

| Metric | Value |
|---|---|
| Signal word | 1.00 (20/20) |
| H-code F1 | 0.860 (regex baseline: 0.599) |
| P-code F1 | 0.716 (regex baseline: 0.050) |
| CAS exact | 1.00 (20/20) |
| Throughput | ~118 tokens/s (hybrid), ~131 tokens/s (pure model) |
| Size | 2.4 GB, Q4_K_M (5.12 bits per weight) |

The P-code score is honestly below target. Rare codes and combined
codes (e.g. `P305+P351+P338`) are still the weak point. The H-code
score crossed the 0.85 bar in the v2 retrain; P-codes did not.

## How it was built

1. **Corpus:** 542 public SDS documents harvested from Evonik, VWR,
   BASF, Honeywell, and Sigma-Aldrich.
2. **Teacher:** Muse Glimmer 1.5 labelled the hazard sections into
   structured JSON.
3. **Student:** Gemma 3 4B (vision-language base), fine-tuned with
   LoRA (rank 32, alpha 64), 3 epochs on 282 training examples.
4. **Masked loss:** the prompt is masked out — loss is spent only on
   the JSON answer tokens. This fixed severity confusion that the
   first full-sequence run showed.
5. **Merge and quantize:** LoRA merged into the base model, then
   quantized F16 → Q4_K_M (GGUF).
6. **Evaluate:** hybrid eval on 20 held-out documents, with a regex
   baseline run on the same set.

## Who it is for

Chemical companies, pharma firms, and EHS teams that ingest Safety
Data Sheets at scale — procurement, compliance, and inventory
systems that need structured hazard data without sending PDFs to a
cloud API.

## Status

Weights are being prepared for Hugging Face. The code and training
pipeline live with the model once published.

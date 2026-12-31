---
name: "Semap"
description: "LLM-driven semantic column mapping that normalizes heterogeneous tabular data into a single target schema — no hardcoded mappings, no per-file scripts."
tags: ["semantic-mapping", "tabular-data", "LLM", "ontology", "normalization"]
link: "https://github.com/avinash/semap"
startDate: "2026-12-08"
---

## The problem

Vendor A calls a column `EmpID`. Vendor B calls it `staff_number`.
Vendor C calls it `employee_no`. They mean the same thing. The usual
fix is a script per file with hardcoded column mappings. Every new
file needs a new script.

## How it works

1. **Inspect** — read the source file (CSV, JSON, JSONL, Excel) and
   profile its columns: names, types, sample values.
2. **Match** — an LLM matches each source column to a target field,
   using a domain ontology: synonyms, semantic hints, descriptions.
3. **Extract** — one reusable extraction engine applies the mapping
   and outputs normalized JSON.
4. **Validate** — check the output against the ontology: required
   fields present, types correct, value ranges valid.
5. **Convert** — write validated data to a formatted Excel file.

## Design choices

- **Mapping, not code.** The LLM produces a column mapping (a JSON
  object), not a Python script. One extraction engine works with any
  mapping.
- **Ontologies per domain.** Papers, products, payroll — each domain
  has its own target fields, synonyms, and validation rules.
- **No hardcoded mappings.** A new source format needs zero code
  changes. The LLM handles the matching.
- **Validation is separate.** Extraction passes values through. The
  validator flags problems. Nothing is silently changed.

## Results

Tested on the MaDI-Bench dataset (Mannheim Data Integration
Benchmark):

| Domain | Rows | Source formats | Column variants mapped | Errors |
|--------|------|----------------|----------------------|--------|
| Papers | 182,059 | 3 (JSONL) | 34 → 12 target fields | 0 |
| Products | 3,012 | 4 (JSON) | 25 → 25 target fields | 0 |
| Games | 74,951 | 3 (CSV) | partial (products ontology) | — |
| Music | 37,255 | 3 (CSV) | partial (products ontology) | — |
| Companies | 14,016 | 3 (CSV) | partial (products ontology) | — |

In the papers domain, 34 unique column header variants were mapped to
12 target fields across 3 source formats, with zero errors on 182K
rows.

## Technical details

**LLM:** Qwen 3.8 27B, local, via llama.cpp (OpenAI-compatible API)

**Input:** CSV, JSON, JSONL, Excel (.xlsx, .xls)

**Output:** formatted Excel file conforming to the target schema

**Dependencies:** pandas, openpyxl, openai, pydantic

## Status

**POC COMPLETE** — Core pipeline working. Papers and products
ontologies built. The learning loop (ontology grows with new column
headers) is in progress.

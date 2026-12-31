---
slug: safety-incident-classifier
name: Safety Incident Classifier
task: Incident description → safety taxonomy category
accuracy: Not yet measured
gpu: "Target: 6GB (Q4_K_M)"
status: COMING SOON
industry:
  - Manufacturing
  - Energy
  - Construction
description: Planned fine-tuned SLM that classifies free-text safety incident descriptions into a taxonomy — slip/fall, chemical exposure, machinery injury, and more. Language understanding, not lookup.
category: Classification & routing
started: 2026-12-31
---

## Planned

This model is planned, not built. Nothing on this page is a
measurement yet.

## What it will do

Given a free-text safety incident report, the model returns the
incident category from a fixed taxonomy. "Worker slipped on wet
floor" → slip/fall. "Chemical splash to eye" → chemical exposure.

Built on an open-weight model, planned to run on-prem.

## Why an SLM fits

Incident descriptions are prose with recognizable patterns. The
model learns what an incident description *looks like*, which
generalizes to unseen incidents — unlike arbitrary ID lookup, where
a fine-tuned model memorizes the training set and fails on new
entries.

## Planned training data

Public incident corpora: OSHA, NASA ASRS, and MSHA.

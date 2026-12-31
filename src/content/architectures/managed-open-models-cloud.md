---
slug: managed-open-models-cloud
name: Managed Open Models in the Cloud
problem: How open-source models can be set up as a managed service on Azure, GCP, or AWS — without operating GPU hosts yourself
stack:
  - Azure AI Foundry
  - Vertex AI
  - Amazon Bedrock
  - SageMaker
description: An architecture-level comparison of managed open-model services on Azure, GCP, and AWS — catalogs, deployment models, identity, networking, and when managed beats self-hosted.
category: Hosting & deployment
started: 2026-12-31
---

Open model files are free to download. So the cost is only hosting: the
GPUs, the scaling, keeping it running. A managed service means you pay
the vendor for hosting, and you just call an API. This page is about
choosing that well — which cloud, which deployment model, and what you
give up.

## TL;DR

- Managed = you rent the endpoint, not the GPU. The vendor runs the model
  and the API; you own identity, networking, and governance.
- Serverless for spiky traffic, dedicated deployments for steady load.
- Use cloud identity, not API keys. Use private networking, not public URLs.
- This page is about open weights only, and about architecture — not
  pricing (it changes too fast to print), and not self-hosting on VMs
  (that is the local architecture with a different address).

## What "managed" actually means

Five ideas. Everything else on this page builds on them.

**Managed endpoint.** A URL the vendor runs. Nothing to install, nothing
to patch, no server to keep alive. You send a request with proof of
who you are; the vendor's GPUs answer.

**Serverless vs dedicated.** Serverless means pay per call, no server
for you to manage. The trade: the first call after idle can be slow
(a "cold start"). Dedicated means always-on capacity you pay for even
when idle. The trade: predictable, and cheaper when traffic is steady.

**Identity vs API key.** An identity token is a short-lived proof from
your cloud account — it says who you are, and you can revoke it. An API
key is a secret string that lives in a config file forever. Use the
identity token.

**Private networking.** Your prompts never cross the public internet.
The cloud connects your private network to the endpoint directly. This
removes the attack surface and the TLS work the local gateway had to do.

**Open weights.** The model files themselves are downloadable and free
to use. The vendor is only hosting them. If you want full control, you
can download the same files and run them yourself — that is the local
architecture.

## Architecture

![Managed cloud inference: client, managed endpoint, model hosting, identity and private network](/images/architectures/cloud-managed.svg)

| Part | What it is | Who operates it |
|---|---|---|
| Client | Application using an OpenAI-compatible (or provider-native) API | You |
| Managed endpoint | The API surface: auth, quotas, logging, scaling | Vendor |
| Model hosting | GPU fleet running the open weights | Vendor |
| Identity | Cloud identity tokens (Entra ID, IAM, Google credentials) | You issue, vendor verifies |
| Network | Private endpoints / VPC peering, or public HTTPS | You configure |

The shape is the same as the local gateway, with the roles reversed: in
the local architecture *you* operate the edge and the model. In the
managed one the vendor operates both, and your design surface moves to
identity, networking, and governance.

## Your choices

### Managed first, self-hosted only when you need control

Default to a managed endpoint. Self-host on cloud VMs only when a
requirement forces it: a custom runtime, fine-tuned weights that do not
fit the catalog, or data that cannot leave a VPC.

Why: a managed endpoint removes GPU provisioning, driver patching, and
capacity planning — the three most failure-prone parts of the local
architecture. The moment you self-host on VMs you have rebuilt the local
architecture with worse networking.

### Serverless for spiky traffic, dedicated for steady load

Serverless has zero idle cost and instant availability, but cold
starts and per-request pricing punish steady load. Dedicated capacity
costs when idle but is predictable, and usually cheaper at sustained
throughput. The crossover depends on your traffic shape, not on vendor
marketing.

### Identity, not API keys

Authenticate with cloud identity — Entra ID, Google credentials, IAM
roles — not long-lived API keys. Identity gives per-user attribution,
short-lived tokens, and revocation through the identity provider. An
API key is a secret that lives in config files forever. This is the
managed equivalent of the gateway's token check, and it is strictly
better, because the platform already solved it.

### Private networking by default

Reach the endpoint through a private endpoint or VPC connection
wherever the platform supports it. Every public endpoint is an attack
surface and a data-egress path. Private networking keeps prompts inside
your network boundary and removes the TLS and rate-limiting work the
local gateway had to do — the platform does it. If you cannot use
private networking, you have reintroduced the hardening problem on top
of a managed service.

### Pin the model version

Deploy a specific model version, not "latest". Managed catalogs update
models. A silent update can change outputs, latency, and cost. Pin the
version, re-run your evals when you upgrade, and treat upgrades like
dependency upgrades — deliberately, not by accident.

### Keep the exit open

Keep clients on an OpenAI-compatible API and keep prompts and evals
portable. Managed endpoints differ in pricing, availability, and
termination policy. The exit cost is the application code. If clients
speak the standard API, moving clouds is a configuration change. If
they speak vendor SDKs, it is a rewrite.

## The three clouds

Now that the choices are clear, the clouds are just three ways to buy
the same shape.

| Cloud | Open-model service | Deployment models | Notes |
|---|---|---|---|
| **Azure** | Azure AI Foundry model catalog | Serverless endpoints; dedicated deployments on Azure ML compute | Strongest story when the rest of the stack is already Azure (Entra ID, private endpoints, Azure Monitor) |
| **GCP** | Vertex AI Model Garden | Serverless prediction endpoints; dedicated endpoints on Vertex AI | Mature model garden with fine-tuning and evaluation tooling built in |
| **AWS** | Amazon Bedrock; SageMaker JumpStart | Bedrock managed models (incl. open weights via Marketplace); SageMaker endpoints with custom containers | Bedrock is the fastest path; SageMaker is the control path when you need your own container or fine-tuning |

## What this gives up

- **You rent capacity, not control.** You cannot patch the runtime,
  choose the quantization, or inspect the KV cache. If a model
  misbehaves, your options are: change prompts, change models, or
  self-host.
- **Data residency is a negotiation.** Prompts go to the vendor's
  region and may be logged. Private networking and region pinning
  mitigate this; they do not eliminate it. Some data simply should not
  use managed inference — for that, the local architecture exists.
- **Cost surprises.** Serverless pricing per token is easy to
  underestimate at scale; dedicated capacity bills whether used or not.
  Set quotas and budgets on day one.
- **Catalog lag and availability.** The model you want may not be in
  the catalog, or not in your region. Check before designing around it.

## Failure modes

| Failure | What you see | What to do |
|---|---|---|
| Endpoint throttled or quota hit | 429s from the vendor | Back off, raise the quota, or move steady load to dedicated capacity |
| Model version retired | Endpoint fails, or is silently replaced | Pin versions; keep a fallback endpoint |
| Cold start on serverless | First request slow, sometimes times out | Warm-up calls, or dedicated capacity for latency-sensitive paths |
| Identity misconfiguration | 401 or 403 on every request | Check the caller's principal and the endpoint's access policy, not the app code first |
| Region outage | Endpoint unavailable | Multi-region only if availability requirements demand it |

## Where it grows next

1. **Prove value on serverless** — validate the model and prompts with
   zero infrastructure.
2. **Move steady traffic to dedicated** — predictable cost, no cold
   starts, when load is sustained.
3. **Fine-tune, then decide** — if fine-tuning on your data pays, the
   question becomes whether the vendor's fine-tuning pipeline fits, or
   whether a self-hosted model is better.
4. **Hybrid** — hot path on managed, sensitive data on self-hosted.
   The two architectures in this set are complements, not competitors:
   the OpenAI-compatible API is what makes splitting traffic between
   them possible.

First deployment on each cloud is a console or CLI action, not a build:
Azure AI Foundry (project, catalog model, endpoint), Vertex AI (Model
Garden, prediction endpoint), or Amazon Bedrock (enable the model,
call it with IAM credentials). Start from the vendor docs linked in
Resources.

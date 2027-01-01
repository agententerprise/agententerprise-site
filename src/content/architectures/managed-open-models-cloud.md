---
slug: managed-open-models-cloud
name: Managed Open Models in the Cloud
problem: How open-source models can be set up as a managed service on Azure, GCP, or AWS — without operating GPU hosts yourself
stack:
  - Azure AI Foundry
  - Vertex AI
  - Amazon Bedrock
  - SageMaker
description: Managed open-model services on Azure, GCP, and AWS, with dated prices, a cost model, per-application scaling, and what happens to your data.
category: Hosting & deployment
started: 2026-12-31
---

Open model files are free to download. So the cost is only hosting: the
GPUs, the scaling, keeping it running. A managed service means you pay
the vendor for hosting, and you just call an API. This page is about
choosing that well — which cloud, which deployment model, and what you
give up.

Prices below are list prices checked on **31 December 2026** (US East /
US regions, USD per 1M tokens). They change. The cost model is the
durable part; re-run it with the day's prices before you commit.

## TL;DR

- Managed = you rent the endpoint, not the GPU. The vendor runs the
  model and the API; you own identity, networking, and governance.
- Serverless (pay per token) for spiky traffic; dedicated capacity
  (pay per hour) for steady load. The crossover is a calculation, not
  a rule — see the cost model below.
- Scale **per application, not per platform.** One deployment type
  cannot serve a chatty customer app and a nightly batch job well.
- Use cloud identity, not API keys. Use private networking, not public
  URLs.
- The endpoint lives inside your virtual network: private endpoint,
  private DNS, firewall rules, region pinning, cloud identity. The
  data stays inside your boundary, in the region you choose.
- This page is about open weights only, and about architecture — not
  self-hosting on VMs (that is the local architecture with a different
  address).

## Cost, as of 31 December 2026

Three different billing shapes hide behind "managed". Get the shape
right first; the model price second.

| Cloud | Service | Serverless (pay per token) | Dedicated (pay per hour) |
|---|---|---|---|
| **Azure** | Microsoft Foundry | Pay-as-you-go per token; scales automatically, no idle cost | Provisioned Throughput Units: about $1 per PTU-hour (global), $1.10 data zone, $2 regional; reservations discount |
| **GCP** | Vertex AI Model Garden | Managed API per token; Google sets the rate for open weights | Self-deployed endpoint on a GPU you pay for hourly, plus a management fee — about $3.37/hr all-in for an A100 40GB, about $11.27/hr for an H100 80GB |
| **AWS** | Amazon Bedrock | On-demand per token, plus Flex (about 50% cheaper) and Priority (75% premium) tiers | Provisioned Throughput: model units billed hourly, for dedicated capacity and most fine-tuned models |

Open-weight list prices, input / output per 1M tokens:

| Model | Azure (Foundry, serverless) | GCP (Vertex, managed API) | AWS (Bedrock, on-demand) |
|---|---|---|---|
| gpt-oss-120b | $0.15 / $0.60 | — | $0.15 / $0.60 |
| gpt-oss-20b | — | — | $0.07 / $0.30 |
| Llama 4 Maverick 17B | — | — | $0.24 / $0.97 |
| Llama 4 Scout 17B | — | — | $0.17 / $0.66 |
| Llama 3.3 70B | — | about $1.36 blended | $0.72 / $0.72 |
| Mistral Large 3 | — | — | $0.50 / $1.50 |
| DeepSeek v3.2 | — | — | $0.62 / $1.85 |

Two things jump out. First, the same weights are not the same price
everywhere: Llama 3.3 70B is about $1.36/M blended on Vertex and
$0.72/M each way on Bedrock — roughly a 55% premium over dedicated
inference providers on Google, and Bedrock's own markup over those
providers is larger still on some models. Second, batch pricing halves
most rates on Bedrock (and exists on Azure too), so a nightly job and a
live chat app should not share a billing path.

### The worked example

Take a mid-size deployment: 2 million tokens a day, split 60% input,
40% output, traffic that spikes 8x during business hours and drops to
near zero overnight.

- **Serverless, Bedrock Llama 3.3 70B:** 1.2M input + 0.8M output at
  $0.72/M = about **$1.44/day, about $43/month**. No idle cost, cold
  starts on the first call after idle.
- **Serverless, Vertex Llama 3.3 70B:** about **$2.72/day** at the
  blended $1.36/M — the same workload, 1.9x the price, because of the
  managed-layer markup.
- **Dedicated, Vertex self-deployed A100:** about $3.37/hr = about
  **$2,426/month before serving a single token**, and dedicated
  endpoints do not scale to zero. At $1.36/M you would need roughly
  **59 million tokens a day, every day**, just to break even with the
  managed API.

The rule of thumb: dedicated capacity only pays when utilisation is
high and steady. If your GPU sits idle overnight, you are paying rent
on an empty room. Serverless wins until daily volume is in the tens of
millions of tokens — then dedicated wins on cost and on latency
(no cold starts).

And the floor beneath all of this: a self-hosted 3090 costs
electricity and patience, not rent. That is the local architecture's
whole argument. Managed is what you buy when you do not want to run
GPUs; it should be priced against that, not against another cloud.

## Scaling: per application, not per platform

Scaling in a managed service is not one knob. It is three different
mechanisms, and the right one depends on the application's traffic
shape. Deploy each application to its own endpoint, with its own
scaling rule — do not run a spiky customer app and a nightly batch job
off one deployment.

| Application shape | Deployment | Scaling rule | What you trade |
|---|---|---|---|
| Customer chat, bursts, latency matters | Serverless / on-demand | Vendor auto-scales; no replicas to manage | Cold start after idle; per-token price at steady load |
| Steady throughput, predictable load | Dedicated (PTU on Azure, Provisioned Throughput on Bedrock, self-deployed endpoint on Vertex) | Fixed capacity, sized to peak; scale by adding units, not by waiting | Pays when idle; no scale-to-zero |
| Nightly batch, offline jobs | Batch / Flex tier | Submit a job; vendor runs it at a discount | Results arrive later; no real-time guarantee |
| Latency-critical, spiky | Dedicated + warm serverless fallback | Keep a minimum of warm capacity; overflow to serverless | You pay for the warm floor |

Per cloud, concretely:

- **Azure:** serverless pay-as-you-go scales automatically with
  demand. Provisioned Throughput buys fixed capacity (in PTUs) that
  does not scale down — size it to sustained load, and use a
  one-month or one-year reservation to cut the hourly rate. Azure ML
  dedicated endpoints can autoscale between a minimum and maximum
  replica count, which is the middle ground.
- **GCP:** the managed API scales on its own. A self-deployed Vertex
  endpoint scales between a minimum and maximum number of GPU nodes —
  but it does not scale to zero, so the minimum node count *is* your
  idle bill. Set the minimum to zero only if you accept cold starts.
- **AWS:** on-demand inference scales automatically. Provisioned
  Throughput buys model units (tokens per minute) billed hourly —
  again, fixed, no scale-down. The useful trick is per-request tiers:
  one application can send urgent calls to the Priority tier (75%
  premium) and background work to Flex (about 50% cheaper), through a
  `service_tier` parameter. Batch goes to S3 at half price.

Scale up when latency or throttling (429s) shows in your metrics, not
on a calendar. Scale down when the dedicated bill exceeds what
serverless would have charged for the same tokens — run that
comparison monthly, because prices move.

## Data: the endpoint lives inside your virtual network

In today's cloud, "inside the organisation" means inside your
virtual network. A managed endpoint, set up the right way, is exactly
that: a resource in your subscription, reachable only from your
virtual network, pinned to a region you choose. The model runs on
vendor GPUs — but the endpoint belongs to you, the same way a VM in
your VNet does. What matters is the boundary, and the boundary is
yours. Here is how it is put in place.

- **Private endpoint (Azure) / VPC endpoint (AWS) / Private Service
  Connect (GCP).** The endpoint gets a private IP address inside your
  virtual network. Your app calls it over that private address.
  Traffic never crosses the public internet — no public URL, no
  internet route.
- **Private DNS zone.** The endpoint's name resolves to the private
  IP only. If the private path is down, the call fails closed
  instead of falling back to a public address.
- **Network Security Groups / security groups and firewall rules.**
  Only the subnets and workloads you allow can reach the endpoint.
  Everyone else is refused at the network layer, before the model
  ever sees a request.
- **Cloud identity, not API keys.** Entra ID (Azure), IAM roles
  (AWS), and Google service accounts authenticate every call with a
  short-lived token. You see exactly who called, and revoking access
  is one action in the identity provider.
- **Region pinning.** A regional or in-region endpoint keeps the
  inference inside one region or one geographic area. Global routing
  is about 10% cheaper, but it lets the vendor route anywhere. Pick
  regional when a residency rule requires it, and budget the
  premium.
- **No training on your data.** Azure, AWS, and Google all state
  they do not use customer prompts or responses to train their
  models. For open weights this is doubly clear: the model files are
  public and identical everywhere, and inference just runs those
  fixed weights on your prompt. Turn request logging off on day one
  — some observability features log by default unless disabled.

With these in place, the data stays inside your virtual network
boundary, in the region you pinned, under your identity. That is the
same security posture as any other workload you run in the cloud.
Self-hosting on your own GPU is the next step out — full control of
the model process itself — but for most teams the VPC-native managed
endpoint is the right place to start.

## What "managed" actually means

Five ideas. Everything else on this page builds on them.

**Managed endpoint.** A URL the vendor runs. Nothing to install,
nothing to patch, no server to keep alive. You send a request with
proof of who you are; the vendor's GPUs answer.

**Serverless vs dedicated.** Serverless means pay per call, no server
for you to manage. The trade: the first call after idle can be slow
(a "cold start"). Dedicated means always-on capacity you pay for even
when idle. The trade: predictable, and cheaper when traffic is steady.

**Identity vs API key.** An identity token is a short-lived proof from
your cloud account — it says who you are, and you can revoke it. An
API key is a secret string that lives in a config file forever. Use
the identity token.

**Private networking.** Your prompts never cross the public internet.
The cloud connects your private network to the endpoint directly. This
removes the attack surface and the TLS work the local gateway had to
do.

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

## Sources

Prices and scaling rules checked 31 December 2026: AWS Bedrock
pricing page (US East Ohio); Microsoft Foundry model pricing and
Azure OpenAI pricing pages; Google Cloud Model Garden pricing pages;
third-party summaries of Vertex AI Model Garden markup (Spheron,
Dec 2026) and Bedrock tier pricing (VDF AI, Dec 2026). Re-check
before budgeting — these rates move.

---
slug: managed-open-models-cloud
name: Managed Open Models in the Cloud
problem: How to run open-source models as a managed service on Azure, GCP, or AWS — without operating GPU hosts yourself
stack:
  - Azure AI Foundry
  - Vertex AI
  - Amazon Bedrock
  - SageMaker
description: Run open-source models as a managed service on Azure, GCP, or AWS. Why open models, what managed means, what it costs, and how to scale per application.
category: Hosting & deployment
started: 2026-12-31
---

You can run an open-source model as a managed service on Azure, GCP,
or AWS. You ask for an endpoint, you call it with an API, and the
cloud runs the model for you. This page is about doing that well:
which model, how to pay for it, how to scale it per application, and
how to keep the endpoint inside your own virtual network. The
pricing example is in the cost section. Adapt the numbers to your
own volume.

## Why open-source models

There are two reasons, and both matter.

The first is that they are close enough now. A few years ago an
open model was a compromise. You picked one because you needed
portability or cost control, and you accepted that it would be
worse than the closed frontier models on hard tasks. That trade-off
has narrowed. On DeepSWE v1.1, which is 113 long software
engineering tasks across 91 repositories, solved by an agent in an
isolated environment, a 30-billion-parameter open model (Muse
Glimmer 1.5) scores 74.1%, matching GPT-6 Astra exactly. On
Terminal-Bench 4.1, which is 66 professional terminal tasks, the
gap is still real: closed leaders score around 60–70%, open models
are in the 28–35% range. So the honest summary is this: on focused
coding and agent tasks, the best open models are in the same
conversation as the closed ones. On hard, open-ended terminal work,
the closed leaders still lead. Which of those two kinds of work you
are doing is a question only your own evaluation can answer.

The second reason is the token economics, and this one is not
close. A closed model like Claude Sonnet costs about \$2 per
million input tokens and \$10 per million output tokens. An open
model like Llama 3.3 70B costs \$0.72 each way on Bedrock, and
gpt-oss-20b costs \$0.07 and \$0.30. On output tokens, which are
the ones that dominate an agent's bill because the model writes the
work, that is roughly fourteen times cheaper for Llama and thirty
times cheaper for gpt-oss. If your agent is writing a lot, the open
model is not just cheaper. It is a different order of magnitude
cheaper.

The managed catalogs also carry Qwen and DeepSeek. They are fine
models too. Check their licensing and data terms before you use
them, as with any model. And because the weights are public and
identical everywhere, what you test locally is what runs in the
cloud. You can move clouds, or take the model home, at any time.
That portability is not a nice-to-have. It is the reason to pick an
open model over a closed one for anything that is not a pure
frontier-reasoning workload.

## What managed means

When you use a managed service, you pay only for hosting. The model
itself is open and free to use. What you are buying is the GPU, the
scaling, and the uptime. The vendor runs the model and the API. You
keep the identity, the network, and the decisions.

This is worth saying plainly because the marketing language around
"managed AI" tends to blur the line. You are not buying the model.
You are buying a server that runs the model, a load balancer in
front of it, and a promise that it will be up. The model file is
the same file you could download from Hugging Face and run on your
own GPU. The managed service is the hosting layer, nothing more.

There are two ways to pay for that hosting: per token and per hour.
Both are covered in the cost section, with cloud-specific pricing
and a worked example.

## What it costs

Prices checked 31 December 2026, US regions, per 1M tokens. They
change. Re-check before every budget cycle.

**Pay per token.** You pay for each request, and nothing when you
make no requests. The endpoint scales itself up and down. The trade
is a slow first call after a quiet spell, a cold start, and a price
that grows with every token, so steady, heavy traffic gets
expensive.

**Pay per hour.** You reserve capacity that runs all the time, and
you pay for it whether it is busy or idle. The trade is the
opposite: predictable cost and no cold starts, but rent on an empty
room overnight.

How each cloud prices the two:

- **Azure.** Pay-per-token endpoints scale themselves. Provisioned
  Throughput Units run about \$1 per PTU-hour (global), \$1.10 data
  zone, \$2 regional. gpt-oss-120b is \$0.15 / \$0.60 per 1M
  tokens.
- **GCP.** The managed API is per token at Google's rate.
  Self-deployed endpoints bill a GPU hourly plus a management fee —
  about \$3.37/hr for an A100 40GB, about \$11.27/hr for an H100
  80GB. Llama 3.3 70B runs about \$1.36/M blended.
- **AWS.** Bedrock charges per token, with a Flex tier about 50%
  cheaper and a Priority tier at a 75% premium. Provisioned
  Throughput buys model units by the hour. Llama 3.3 70B is \$0.72
  / \$0.72, gpt-oss-20b is \$0.07 / \$0.30, gpt-oss-120b is \$0.15
  / \$0.60, Llama 4 Maverick 17B is \$0.24 / \$0.97, Llama 4 Scout
  17B is \$0.17 / \$0.66, Mistral Large 3 is \$0.50 / \$1.50, and
  DeepSeek v3.2 is \$0.62 / \$1.85.

The same model is not the same price everywhere. Llama 3.3 70B is
about \$1.36/M blended on Vertex and \$0.72/M each way on Bedrock.
That difference is the managed layer's margin. It is worth checking
before you design around a catalog.

### A simple example

Say you use 2 million tokens a day, 60% input and 40% output, with
traffic that spikes during the day and drops near zero at night.
This is a realistic profile for a customer-facing agent that is
busy during business hours and quiet at night.

- **Pay per token on Bedrock, Llama 3.3 70B:** about \$1.44 a day,
  about \$43 a month. No idle cost. First call after idle can be
  slow.
- **Pay per token on Vertex, same model:** about \$2.72 a day,
  because of the higher rate.
- **Pay per hour, a dedicated A100 on Vertex:** about \$3.37 an
  hour, about \$2,426 a month before a single token is served. You
  would need roughly 59 million tokens a day, every day, just to
  match the per-token price.
- **For comparison, a closed model** — Claude Sonnet at \$2 / \$10
  per 1M tokens, on the same 2 million tokens a day: about \$10.40 a
  day, about \$312 a month. The open model above costs \$43 a
  month. Same work, roughly seven times cheaper, before you count
  the batch and Flex discounts that open models also get.

The break-even between per-token and per-hour is not a fixed number.
It depends on the model, the cloud, and your traffic pattern. As a
rough guide: pay per token while use is low or uneven. Once use is
high and steady day and night, reserved capacity tends to cost less
and avoids cold starts.

## Scaling: one answer per application

Scaling is a choice per application, not per platform. Each
application tends to do best with its own endpoint and its own
rule.

| Application | Pay how | How it scales |
|---|---|---|
| Customer chat: bursts, latency matters | Per token | The vendor scales itself; accept a cold start after idle |
| Steady internal tool: busy all day | Per hour | Fixed capacity, sized to your peak; add units when latency slips |
| Nightly batch: offline jobs | Batch / Flex tier | Submit a job; it runs at a discount, results later |
| Latency-critical and spiky | Per hour, plus a per-token overflow | Keep a warm floor running; bursts spill to per-token |

How each cloud does it:

- **Azure.** Pay-per-token endpoints scale automatically.
  Provisioned Throughput is fixed capacity — size it to sustained
  load, and take a one-month or one-year reservation to cut the
  hourly rate.
- **GCP.** The managed API scales itself. A self-deployed endpoint
  scales between a minimum and maximum number of GPU nodes — but it
  does not scale to zero, so the minimum is your idle bill.
- **AWS.** On-demand scales itself. Provisioned Throughput buys
  fixed model units, billed hourly. One useful trick: a single
  application can send urgent calls to the Priority tier and
  background work to the cheaper Flex tier, through a `service_tier`
  setting.

Scale up when latency or 429 errors show up in your metrics. Scale
down when the hourly bill exceeds what per-token pricing would have
charged for the same work. Run that comparison once a month.

Once you have steady traffic, the next step is usually reserved
capacity, then fine-tuning if your data pays for it. Fine-tuning an
open model on your own data is where the managed service starts to
look like a real advantage over a closed API: you get a model that
knows your domain, at open-model prices, on infrastructure you
control. All three clouds offer fine-tuning for open models. Azure
AI Foundry and Vertex AI both support supervised fine-tuning on
catalog models, with the fine-tuned weights stored in your own
storage account. AWS SageMaker is the control path when you need
your own container, your own training loop, or a custom dataset
pipeline. The fine-tuned model deploys back to the same managed
endpoint you already have, so the network, identity, and scaling
setup does not change.

The question is whether your data is good enough to make
fine-tuning pay. If your evaluation shows the base model already
handles your workload well, fine-tuning adds cost without adding
accuracy. If it does not, fine-tuning on a few thousand examples of
your own data tends to close the gap faster than prompt engineering
does. Run the eval before you fine-tune, not after.

## Data: the endpoint lives inside your virtual network

In today's cloud, "inside the organisation" usually means inside
your virtual network. A managed endpoint, set up with a private
endpoint, is a resource in your subscription, reachable only from
your virtual network, pinned to a region you choose. The model runs
on vendor GPUs, but the endpoint sits inside your boundary — the
same way a VM in your VNet does. The "data leaves your network"
objection to managed models is usually based on an older
architecture where the API was a public URL. That is not how it
works now.

Here is how it is put in place:

- **Private endpoint (Azure) / VPC endpoint (AWS) / Private Service
  Connect (GCP).** The endpoint gets a private IP address inside
  your virtual network. Your app calls it over that private address.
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
  models. For open weights this is straightforward: the model files
  are public and identical everywhere, and inference just runs those
  fixed weights on your prompt. Turn request logging off on day one
  — some observability features log by default unless disabled.

With these in place, the data stays inside your virtual network
boundary, in the region you pinned, under your identity — the same
security posture as other workloads you run in the cloud.
Self-hosting on your own GPU gives full control of the model
process itself, at the cost of running it yourself. For most
enterprises, the managed endpoint inside your VNet is the right
balance.

## Moving between clouds, or taking the model home

Because the weights are public and identical everywhere, what you
test locally is what runs in the cloud. The OpenAI-compatible API
layer is what makes this practical: the same client code works
against a local llama.cpp server, a Bedrock endpoint, a Vertex
endpoint, or an Azure Foundry endpoint. You change the base URL and
the credentials. You do not change the request format, the response
parsing, or the retry logic.

In practice, put a single API gateway in front of all your model
calls. OpenRouter is one option. It sits between your application
and the model providers, and it speaks the OpenAI-compatible API on
both sides. Your application calls one endpoint. OpenRouter routes
the call to the provider you name in the request: a Bedrock model,
a Vertex model, an Azure Foundry model, a local llama.cpp server,
or any other OpenAI-compatible backend. Switching providers is a
change to the model identifier in the request body, not a change to
your client code, your network setup, or your identity
configuration.

This is the portability that a closed API does not give you. You
are not locked to a vendor's pricing, a vendor's region, or a
vendor's deprecation schedule. If a model gets expensive on one
cloud, you point the gateway at the same model on another cloud, or
at a self-hosted copy, and the change is one line in your
configuration. If a provider retires a model version, you swap the
identifier. Your application does not know the difference, and it
does not need to.

## Failure modes

| Failure | What you see | What to do |
|---|---|---|
| Throttled or quota hit | 429 errors | Back off, raise the quota, or move steady load to dedicated capacity |
| Model version retired | Endpoint fails, or is silently replaced | Pin versions and keep a fallback endpoint |
| Cold start on per-token endpoints | First request is slow, sometimes times out | Warm-up calls help; dedicated capacity helps more for latency-sensitive paths |
| Identity misconfiguration | 401 or 403 on every request | Check the caller's principal and the endpoint's access policy before looking at the app code |
| Region outage | Endpoint is unavailable | Multi-region only if availability requirements demand it |

The one to watch most closely is the model version retirement. A
cloud provider updates a catalog model, and your endpoint now
points to a different version than the one you tested. Pin the
version in your configuration, and keep a fallback endpoint on a
different cloud or a self-hosted copy.

## Sources

Prices and scaling rules checked 31 December 2026: AWS Bedrock
pricing page (US East Ohio); Microsoft Foundry model pricing and
Azure OpenAI pricing pages; Google Cloud Model Garden pricing pages;
third-party summaries of Vertex AI Model Garden markup (Spheron, Dec
2026) and Bedrock tier pricing (VDF AI, Dec 2026).

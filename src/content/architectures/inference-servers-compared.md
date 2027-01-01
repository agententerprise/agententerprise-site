---
slug: inference-servers-compared
name: Inference Servers, Compared
problem: What an inference server actually is, which engines exist (llama.cpp, vLLM, TensorRT-LLM, Ollama, SGLang), and how to connect one to a local GPU
stack:
  - llama.cpp
  - vLLM
  - TensorRT-LLM
  - Ollama
  - SGLang
description: An architecture-level comparison of inference engines — what they do, how they differ in batching, quantization and operational cost, and when each is the right choice.
category: Runtime & harness
started: 2026-12-31
---

Before you harden a deployment or move it to a cloud, you have to
answer a prior question: what is serving the model? An inference
server is not the model. It is the layer that turns model weights
into an API. That layer decides your throughput, your latency, and
how much of your time goes to operations. Choosing it wrong costs
more than choosing the wrong model.

## TL;DR

- An inference server turns model weights into an API. The API is
  mostly the same everywhere; the engine behind it is where engines
  differ.
- Pick by workload (one user vs hundreds, short vs long context),
  not by benchmark headlines.
- Quantization is a serving decision, made with the engine, not with
  the model.
- This page is about inference only — no training, no managed clouds
  (see *Managed Open Models in the Cloud*), and no benchmark
  numbers: measure on your model, on your GPU.

## What an inference server does

A raw model file does nothing on its own. It needs a runtime that
loads weights into GPU memory, runs the model, and keeps track of
what each request has already seen. That memory has a name: the
**KV cache**. The inference server wraps the runtime in an HTTP API,
usually OpenAI-compatible, so applications can call it without
knowing anything about GPUs.

Two things follow from this. First, the API contract is mostly
stable across engines, so switching engines is usually a
configuration change, not an application rewrite. Second, everything
that matters for performance — batching, KV-cache management,
quantization, kernel quality — lives inside the engine. That is
where the engines differ.

## Anatomy

![Inference server anatomy: client, API server, model engine on GPU](/images/architectures/inference-server.svg)

| Part | What it does | Why it matters |
|---|---|---|
| API server | Parses requests, manages the queue, streams tokens, exposes health and metrics | This is the stable contract. Most clients only ever see this. |
| Scheduler | Decides which requests get GPU time, batches them, preempts when memory runs out | The difference between "works" and "works under load". |
| KV cache manager | Allocates per-request context memory, reuses prefixes, evicts under pressure | Context length and concurrency fight over the same memory. |
| Model engine | Runs the forward pass: kernels, quantization, sampling | Determines raw speed and numerical behaviour. |
| Weights | The model file, usually quantized (GGUF, AWQ, GPTQ, FP8) | Sets the memory floor for everything above it. |

The API server and the engine are often one process (llama.cpp,
vLLM, SGLang), but they are separate ideas. The hardening
architecture in *Hardened Local LLM Inference Gateway* protects the
API server, whatever engine sits behind it.

## The engines

| Engine | Form | Best at | Weakness |
|---|---|---|---|
| **llama.cpp** | Single binary, GGUF weights, CPU + CUDA + Metal + ROCm | Single GPU, edge devices, small models, zero-dependency deployment | Limited high-concurrency batching; not built for datacenter throughput |
| **vLLM** | Python server, safetensors, NVIDIA CUDA | High-throughput serving, large models, continuous batching, prefix caching | Python/GPU-stack operational weight; NVIDIA-centric |
| **TensorRT-LLM** | NVIDIA's compiled engine, custom build per model | Maximum throughput on NVIDIA hardware, large-scale production | Build and maintenance cost; model-specific compilation |
| **Ollama** | llama.cpp with a friendly CLI and model registry | Local development, demos, single-user use | Not a production serving system; limited control |
| **SGLang** | Python server, structured generation, radix-attention prefix caching | Agent workloads, structured output, repeated system prompts | Newer; smaller ecosystem than vLLM |

## Choosing an engine

### Start with the workload, not the benchmark

One user on one GPU and 200 concurrent users with 32k contexts tend
to be different problems. In practice llama.cpp tends to handle the
first well and struggles with the second; vLLM is usually the better
fit for the second. No engine is clearly best at both — and because
the API is compatible, you can usually change your mind later.
Benchmark numbers age in weeks and depend on model, quantization,
and hardware. Measure on your model, on your GPU.

### Quantization is a serving decision

Quantization is how weights are compressed. A 30B model at Q4 fits a
24GB GPU. At FP16 it does not fit at all. Each engine quantizes
differently, and KV-cache type interacts with it. So the right
combination is model + engine + quantization, tested together — not
three independent choices. q8_0 KV cache halves context memory with
negligible measured quality loss for most models. Take that deal when
memory is tight.

### Standardize on the OpenAI-compatible API

Require every engine to speak `/v1/chat/completions`, `/v1/models`,
and `/health`. Then your gateway, your clients, and your tests target
the contract, not the engine. This is what makes switching engines a
configuration change instead of a rewrite.

### One model per process

Every loaded model pins its weights and KV cache in GPU memory. A
process serving five models has five memory footprints and one
scheduler fighting over them. One model per process keeps memory
accounting honest and lets you scale by adding processes or hosts.

### Run it as infrastructure

Run the engine as a supervised service — systemd or a container
orchestrator — with health checks and restart on failure. Engines
crash on out-of-memory errors, bad requests, and driver updates. An
unsupervised process turns a transient error into a permanent
outage. The gateway architecture assumes the backend can be
restarted without the edge noticing.

## What this gives up

- **Throughput vs. simplicity.** llama.cpp deploys in minutes. vLLM
  and TensorRT-LLM deploy in days and need GPU-stack expertise. Pay
  that cost only when concurrency demands it.
- **Quantization vs. fidelity.** Every bit you drop saves memory and
  speed and costs a little quality. At Q4 the cost is usually
  acceptable for chat and extraction. At FP16 it is zero — but the
  model may not fit. There is no free lunch, only a trade you should
  make on purpose.
- **Engine lock-in at the edges.** The chat API is portable. Features
  like prefix caching, structured output, and tool-call parsing
  behave differently per engine. Test the features you use, not just
  "hello world".
- **CPU inference is a fallback, not a strategy.** llama.cpp on CPU
  works and is useful for tiny models and demos. For anything
  latency-sensitive, it is not the plan.

## Failure modes

| Failure | What you see | What to do |
|---|---|---|
| KV-cache out of memory under load | Requests rejected or preempted; engine may crash | Lower max context, enable prefix caching, or move to a batching engine |
| Model file corrupt or wrong format | Engine fails to load; service never starts | Check the checksum; match engine to weight format (GGUF vs safetensors) |
| Driver or CUDA mismatch | Engine crashes at startup | Pin engine and driver versions together; upgrade in lockstep |
| Single GPU host down | Total outage for that model | No failover by design; replicate the host if availability matters |
| Context too long for the KV cache | Requests fail with context-length errors | Enforce a max context at the gateway, not just in the engine |

## Where it grows next

1. **More concurrency** — llama.cpp to vLLM or SGLang, on the same
   API contract.
2. **More scale** — engine hosts behind a gateway that routes by
   model. The gateway stays; the backend becomes a pool.
3. **More models** — a registry with per-model engine profiles
   (quantization, context, batching) instead of hand-tuned launch
   flags.
4. **Managed** — when operating GPU hosts stops paying, the same
   OpenAI-compatible clients move to a managed endpoint (see
   *Managed Open Models in the Cloud*). The application code does
   not change.

## Appendix: connecting an engine to a GPU

The mechanics are engine-specific. The pattern is always the same:
build with GPU support, load weights, bind an address, verify
health.

**llama.cpp** (single binary, GGUF):

```bash
cmake -B build -DGGML_CUDA=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build -j"$(nproc)" --target llama-server
./build/bin/llama-server -m model.gguf --host 127.0.0.1 --port 8080 \
  --n-gpu-layers all --ctx-size 32768
curl http://127.0.0.1:8080/health
```

**vLLM** (Python, safetensors):

```bash
pip install vllm
vllm serve Qwen/Qwen3-4B-Instruct-2507 \
  --host 127.0.0.1 --port 8000 \
  --gpu-memory-utilization 0.9 --max-model-len 32768
curl http://127.0.0.1:8000/health
```

**Ollama** (local development only):

```bash
ollama pull qwen3:4b
ollama serve   # listens on 127.0.0.1:11434
```

Bind `127.0.0.1` in all three. Exposing the engine is a separate
decision, handled by the gateway architecture — never by binding
`0.0.0.0`.

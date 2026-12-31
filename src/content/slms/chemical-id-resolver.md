---
slug: chemical-id-resolver
name: Chemical ID Resolver
task: Substance name → CAS/EC number
accuracy: 88% (vs 70% baseline)
gpu: 6GB (Q4_K_M)
status: LIVE
industry:
  - Chemicals
  - Pharma
  - EHS
modelUrl: https://huggingface.co/agententerprise/chemical-resolver-finetuned-slm
codeUrl: https://github.com/agententerprise/chemical-resolver-finetuned-slm
description: Fine-tuned Qwen3.5-4B SLM that resolves chemical substance names to CAS and EC numbers. Trained on ECHA, PubChem, and CAS Registry data. Runs on 6GB GPU.
---

## What it does

Given a chemical name — trade name, generic name, or a common
variant — the model returns the EC number, the CAS number, and a
confidence level. One call takes under half a second.

```
Input:  "Acetone"
Output: { ec_no: "200-661-7", cas_no: "67-64-1", confidence: "high" }
```

## Who it is for

Chemical companies identifying substances in product formulations.
Pharma firms mapping ingredients to regulatory IDs. EHS teams tracking
hazardous materials. Automotive suppliers (coolants, adhesives,
paints, batteries). Food manufacturers (additives, preservatives,
flavorings).

## Performance

| Metric | Value |
|---|---|
| Accuracy | 88% (22/25 on smoke test) |
| Baseline | 70% (zero-shot Qwen3.5-4B) |
| GPU | 6GB (Q4_K_M quantization) |
| Latency | <500ms per inference |
| Context | 32K tokens |

## How it was built

A teacher-student approach:

1. **Teacher:** Qwen3.8-27B generated labels for training data.
2. **Student:** Qwen3.5-4B-Instruct, fine-tuned with QLoRA (rank 128).
3. **Merge:** LoRA weights merged into the base model.
4. **Quantize:** F16 → Q8_0 → Q4_K_M (GGUF format).
5. **Deploy:** llama-server on a 6GB GPU.

**Training data:**

- ECHA inventories (free, requires attribution)
- PubChem synonyms (free)
- CAS Common Chemistry (~500K substances, free API key)

**Training run:** 7,450 iterations (9.93 epochs).

## How to deploy

**Hardware:** GPU with 6GB+ (GTX 1660 Super, RTX 3060, and similar),
16GB+ RAM, 4GB storage for the Q4_K_M model file.

**Software:** llama.cpp (llama-server), Linux (Ubuntu 22.04+).

```bash
# 1. Download the model
wget https://huggingface.co/agententerprise/chemical-resolver-finetuned-slm/resolve/main/reach-4b-lora-merged-q4_k_m.gguf

# 2. Start the server
llama-server -m reach-4b-lora-merged-q4_k_m.gguf --ctx-size 2048 --n-gpu-layers 36

# 3. Test it
curl http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "chemical-resolver",
    "messages": [{"role": "user", "content": "Identify this substance: Acetone"}]
  }'
```

**Expected output:**

```json
{
  "ec_no": "200-661-7",
  "cas_no": "67-64-1",
  "confidence": "high"
}
```

## Examples

| Input | Output |
|---|---|
| Acetone | `ec_no: "200-661-7", cas_no: "67-64-1"` |
| Ammonium selenite | `ec_no: "231-983-6", cas_no: "7783-19-9"` |
| Bleach | `ec_no: "202-083-7", cas_no: "7681-52-9"` |

## Limits

The model identifies identifiers. A human makes the compliance call.
It was trained on a specific set of mappings. For substances outside
that set it returns a low confidence score or abstains. Treat it as a
fast first pass, then review.

## Links

- **Model weights:** [Hugging Face](https://huggingface.co/agententerprise/chemical-resolver-finetuned-slm)
- **Source code:** [GitHub](https://github.com/agententerprise/chemical-resolver-finetuned-slm)
- **Documentation:** [Model Card](https://github.com/agententerprise/chemical-resolver-finetuned-slm/blob/main/README.md)

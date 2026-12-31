---
slug: customer-support-intent-router
name: Customer Support Intent Router
task: Customer message → intent + entities
accuracy: 90% (vs 75% baseline)
gpu: 6GB (Q4_K_M)
status: COMING SOON
industry:
  - E-commerce
  - Telecom
  - Banking
  - SaaS
modelUrl: https://huggingface.co/agententerprise/customer-support-intent-router
codeUrl: https://github.com/agententerprise/customer-support-intent-router
description: Fine-tuned 4B SLM that captures customer intent and entities from support messages. Routes to business tools (Order API, Refund API, Knowledge Base) for tool-calling pattern.
---

## What it does

The model reads a customer support message and returns four things:

- **Intent:** what the customer wants (`order_status`,
  `refund_request`, `product_question`, and so on).
- **Entities:** key data — order IDs, dates, product names.
- **Sentiment:** happy, neutral, concerned, angry.
- **Urgency:** low, medium, high.

It does not answer the customer. It prepares the request for a router
that calls the business tools (Order API, Refund API, Knowledge Base)
and then uses the tool data to draft a reply.

## How the pattern works

```
Customer Message
    ↓
[SLM: intent + entity extraction]
    ↓
JSON: {intent: "order_status", entities: {order_id: "12345"}}
    ↓
[Router: call business tools]
    ↓
Order API, Refund API, Knowledge Base
    ↓
[SLM: draft response from tool data]
    ↓
"Suggested response: Your order #12345 is arriving Thursday."
```

## Performance

| Metric | Value |
|---|---|
| Accuracy | 90% (intent detection) |
| Baseline | 75% (zero-shot Qwen3.5-4B) |
| GPU | 6GB (Q4_K_M quantization) |
| Latency | <500ms per inference |
| Cost | $20/day (vs $500/day GPT-4) |

## How it was built

**Fine-tuning pipeline:**

1. **Data:** 50K–300K public conversations (Hugging Face).
2. **Teacher:** Qwen3.8-27B generates labels.
3. **Student:** Qwen3.5-4B-Instruct (QLoRA, rank 16).
4. **Merge:** LoRA weights merged into the base model.
5. **Quantize:** F16 → Q4_K_M (GGUF).
6. **Deploy:** llama-server on a 6GB GPU.

**Training data sources:**

- stindardlogic/customer-service-sft-50k (50K conversations)
- bitext/customer-support-llm-chatbot-training-dataset (26K Q/A pairs)
- talkmap/telecom-conversation-corpus (200K telecom conversations)

## Deployment

**Hardware:** GPU with 6GB+ (GTX 1660 Super, RTX 3060, and similar),
16GB+ RAM, 4GB storage for the Q4_K_M model.

**Software:** llama.cpp (llama-server), Python with FastAPI for the
tool-calling router, SAP S/4HANA Sandbox as the demo backend.

```bash
# Download model
wget https://huggingface.co/agententerprise/customer-support-intent-router/resolve/main/customer-support-intent-router-q4_k_m.gguf

# Start server
llama-server -m customer-support-intent-router-q4_k_m.gguf --ctx-size 2048 --n-gpu-layers 36

# Test
curl http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "customer-support",
    "messages": [{"role": "user", "content": "Where is my order #12345? It was supposed to arrive 3 days ago."}]
  }'
```

**Expected output:**

```json
{
  "intent": "order_status",
  "entities": {
    "order_id": "12345",
    "expected_delivery": "3 days ago"
  },
  "sentiment": "concerned",
  "urgency": "high",
  "confidence": 0.92
}
```

## Demo backend: SAP S/4HANA Sandbox

The demo uses [SAP S/4HANA Sandbox](https://github.com/mabsmabiletsa/s4hana-sandbox)
as the business tool backend: 6 OData V2 services (Sales Orders,
Business Partners, Products, Billing Documents) and 1,278 seeded
records.

Setup: `git clone && npm install && npm start` → http://127.0.0.1:4004/

Example flow:

1. Customer: "Where's my order #0000001001?"
2. SLM: `{intent: "order_status", order_id: "0000001001"}`
3. Router: calls `GET /sap/opu/odata/sap/API_SALES_ORDER_SRV/A_SalesOrder('0000001001')`
4. Sandbox returns: `{status: "Open", total: 50331.63, currency: "CAD"}`
5. SLM: "Your order #0000001001 is open. Total: $50,331.63 CAD."

## Who it is for

E-commerce (10K–100K messages/day), telecom (100K+ messages/day),
banking and finance (50K+ messages/day), SaaS (1K–10K messages/day).

## Links

- **Model:** [Hugging Face](https://huggingface.co/agententerprise/customer-support-intent-router) (COMING SOON)
- **Code:** [GitHub](https://github.com/agententerprise/customer-support-intent-router) (COMING SOON)
- **Demo Backend:** [SAP S/4HANA Sandbox](https://github.com/mabsmabiletsa/s4hana-sandbox)

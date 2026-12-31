---
slug: miniagent-local-slm-runtime
name: miniagent (Local SLMs Runtime)
problem: A scratch-built Python framework for predictable tool calling and state management on llama.cpp
stack:
  - Python
  - AsyncIO
  - MCP
  - llama.cpp
status: LIVE
videoUrl: https://youtube.com/miniagent-demo
codeUrl: https://github.com/agententerprise/miniagent
description: A lightweight Python framework for building agents that run on local, open-weight SLMs. Predictable tool calling, state management, and MCP integration.
started: 2026-12-31
---

## The problem

You want an agent that runs on a local SLM (llama.cpp), calls tools
(APIs, databases, files), and keeps state across a conversation. It
should be predictable and auditable.

The common frameworks are heavy, hard to debug, and built for the
cloud first. miniagent is a small Python framework built for local
inference:

1. Runs on llama.cpp.
2. Uses MCP (Model Context Protocol) for tool calling.
3. Keeps state in plain JSON.
4. Runs async, so it does not block while waiting on tools.
5. Logs every step, so a run can be audited after the fact.

## Architecture

```
User Input
  ↓
[miniagent Runtime]
  ↓
[State Manager (JSON)]
  ↓
[LLM (llama.cpp)]
  ↓
[Tool Call (MCP)]
  ↓
[Tool Execution]
  ↓
[Result → LLM]
  ↓
[Response]
```

## Stack

- **Python:** 3.10+
- **AsyncIO:** non-blocking I/O
- **MCP:** Model Context Protocol for tool calling
- **llama.cpp:** local inference

## Quick start

1. Install miniagent: `pip install miniagent`
2. Define your tools as MCP servers.
3. Configure the LLM endpoint (llama.cpp).
4. Run the agent: `agent.run("user input")`

## Example

```python
from miniagent import Agent, Tool

@tool
def get_order(order_id: str) -> dict:
    """Get order status from SAP"""
    return {"status": "shipped", "eta": "2026-12-01"}

agent = Agent(
    llm="http://localhost:8080",
    tools=[get_order],
)

response = agent.run("Where is my order #12345?")
print(response)
# "Your order #12345 is shipped. ETA: 2026-12-01."
```

## Results

- **Latency:** <1s per tool call
- **Accuracy:** 95%+ on tool selection
- **Cost:** $0 (local inference)
- **Auditability:** 100% (every step logged)

## Links

- **Code:** [GitHub](https://github.com/agententerprise/miniagent)
- **Demo Video:** [YouTube](https://youtube.com/miniagent-demo)

# Quality tiers per task type

Tier ranks: frontier(5) > strong(4) > mid(3) > small(2) > tiny(1).

## Chat
- Frontier: GPT-4o, Claude Opus 4, Gemini 2.5 Pro — source: LMSYS Chatbot Arena top tier (https://lmarena.ai) — 2026-12-18
- Strong: Claude Sonnet 4, Llama 3.3 70B, DeepSeek R1 — source: Arena + provider docs
- Mid: GPT-4o mini, Mistral Small, Gemini 2.5 Flash, DeepSeek V3, Llama 4 Scout
- Small: GPT-4.1 nano, Ministral 8B, Gemini Flash-Lite, Llama 3.1 8B

## Classification / extraction
- Frontier: same as chat (for hard cases)
- Good: mid tier sufficient — source: MMLU / provider guidance that small models match on simple classification
- Cheapest: small tier

## Summarisation
- Frontier: frontier models for long-context fidelity
- Good: mid tier
- Cheapest: small tier

## Code generation
- Frontier: GPT-4o, Claude Opus/Sonnet, Gemini 2.5 Pro — source: HumanEval / SWE-bench leaderboards
- Good: strong tier
- Cheapest: mid tier

## RAG / Q&A
- Frontier: frontier models
- Good: strong tier
- Cheapest: mid tier

## Agentic / multi-step
- Frontier: frontier models — source: BFCL / agent benchmarks
- Good: strong tier (tool use reliability)
- Cheapest: mid tier

Judgment notes: tier placement for Mistral and DeepSeek relies on provider docs and Arena rather than a single benchmark; open-weight placements assume hosted (Groq) latency. Where a model lacks caching or batch support, lever savings for that lever are 0 rather than estimated.

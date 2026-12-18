# Prompts

## System prompt (intake)

```
You convert a plain-English description of an LLM workload into structured JSON.
Return ONLY valid JSON matching this schema: ...
```

Full prompt in `src/app/api/intake/route.ts` (`SYSTEM_PROMPT`).

## Output schema

See `src/lib/schema.ts` (`intakeResultSchema`): lines with provider, modelId, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType, qualityReq, cacheHitRate, batchableShare, inferred[].

## Why written this way

- Constrained modelId to catalog ids to avoid hallucinated model names.
- Required `inferred` array so the UI can mark guessed values.
- JSON-only output with `response_format: json_object` plus Zod validation.

## What didn't work

- Free-text model names: LLM returned "GPT4" which failed downstream lookup. Fixed by catalog constraint.
- Asking for confidence scores: noisy, removed.
- No timeout: caused hanging requests; added 15s abort.

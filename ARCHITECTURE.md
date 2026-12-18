## System diagram

```
Browser (Next.js client)
   |  workload lines (localStorage)
   v
Next.js App Router (Vercel)
   |-- /api/intake  -> OpenAI (gpt-4o-mini) -> validated JSON
   |-- /api/reports -> cost engine (deterministic) -> storage
   |-- /api/leads   -> Supabase + Resend
   |-- /report/[id] -> SSR report + OG image
Storage: Supabase (reports, leads) or in-memory fallback
```

## Data flow (plain-English -> report)

1. User types description or fills manual form.
2. `/api/intake` calls LLM with structured-output prompt; validates with Zod; returns lines with `inferred` markers.
3. User reviews/edits lines.
4. `/api/reports` runs `analyzeReport` (deterministic) and stores report.
5. Redirect to `/report/[id]`; OG image generated from savings.

## Stack choice

Next.js 16 (App Router) + TypeScript + Tailwind. Chosen for single deployable unit, serverless routes for secret-safe LLM calls, built-in OG image generation, and Vercel deploy.

## Bounding LLM cost and latency

- Model: gpt-4o-mini (cheap, fast).
- Max input 2000 chars, max output 1200 tokens.
- 15s timeout, abort on timeout.
- Rate limit: 5 req/min/IP.
- Hard daily spend cap $5 (in-memory counter; returns 503 when hit).
- Structured JSON output validated by Zod; invalid -> fallback to manual form.

## Scaling to 10,000 reports/day

- Move rate limiting and spend tracking to Redis/Upstash.
- Cache model catalog and pricing in edge config.
- Queue report generation? It's already sync and cheap (deterministic).
- Add CDN caching for OG images.
- Partition reports table by date; add indexes.

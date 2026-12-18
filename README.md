# Meterline LLM Cost Optimizer

A free tool that takes an LLM workload (model, volume, tokens, task type) and shows what it costs today, which cheaper models would still meet the quality bar, which pricing levers are unused (caching, batch, routing), and the monthly and annual savings. Built as a lead-generation asset for Meterline.

## Screenshots

- `docs/screenshots/intake.png` (placeholder)
- `docs/screenshots/results.png` (placeholder)
- `docs/screenshots/og.png` (placeholder)

Demo video: (add link)

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment variables

- `OPENAI_API_KEY` — for plain-English intake (optional; tool works without it)
- `NEXT_PUBLIC_APP_URL` — public base URL
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — report storage (optional; falls back to in-memory)
- `RESEND_API_KEY`, `RESEND_FROM` — transactional email (optional)

## Deploy

Push to GitHub and import into Vercel. Set the env vars above. Build command `npm run build`.

## Decisions

1. **Next.js App Router over a separate API.** Single deployable unit; serverless routes keep secrets server-side.
2. **Deterministic cost engine, AI only for intake.** Recommendations must be reproducible and testable; LLM only parses free text.
3. **Supabase optional with in-memory fallback.** Lets the app run with zero config locally while supporting persistent storage in production.
4. **In-memory rate limiting.** Simple and dependency-free; documented limitation: resets per instance. Acceptable for a free tool behind a CDN.
5. **Flat 20% committed discount.** Stated assumption; Meterline's real discount varies by volume.

## Links

- Deployed URL: (add after deploy)
- Repo: (this repo)

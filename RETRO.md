## RETRO

### 1. Hardest bug
The OG image route failed the production build because `export const runtime = "nodejs"` conflicted with cacheComponents. I suspected a Turbopack-only restriction, tried removing the route, then read the build error and removed the export. Build passed.

### 2. Decision reversed
I initially planned to compute savings by applying each lever independently to the original cost. Mid-week I realised that double-counts caching on a model being replaced. I switched to sequential application on the recommended model.

### 3. Intake prompt evolution
Early prompt allowed free text model names; the LLM returned "GPT4" which failed validation. I constrained modelId to catalog ids and added an inferred marker. Now invalid output falls back to the manual form.

### 4. AI coding tools
Used an AI assistant for scaffolding and refactors. I did not trust it with pricing numbers or tier placements; those were verified against official pages. It once suggested applying batch discount before caching, which I caught and reordered.

### 5. Self-rating
- Discipline 8: shipped MVP in 6 days with tests.
- Code quality 8: TypeScript strict, Zod validation, deterministic engine.
- Design sense 7: clean cards and chart, mobile not fully tuned.
- Problem-solving 8: resolved build and typing issues.
- Product thinking 8: honest low-savings path and shareable OG loop.

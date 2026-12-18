## Automated tests

Run: `npm run test`

- `tests/cost-engine.test.ts` (7 tests): current cost calc, cheaper recommendation, lever sum == total savings (no double count), zero caching when cacheHitRate 0, zero batch when batchableShare 0, low savings honesty, report aggregation.
- `tests/intake-validation.test.ts` (3 tests): valid intake accepted, invalid provider rejected, out-of-range cacheHitRate rejected.

Lint: `npm run lint`. Type-check: `npm run typecheck`.

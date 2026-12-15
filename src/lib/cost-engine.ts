import { Model, WorkloadLine, LineResult, LeverBreakdown, ModelOption } from "./types";
import { MODELS, getModel } from "./models";
import { requiredTierRank } from "./tiers";

const ROUTING_EASY_SHARE = 0.3; // 30% of requests are "easy" and can route to a small model
const COMMITTED_DISCOUNT = 0.2; // Meterline flat 20% off list

function monthlyCost(model: Model, line: WorkloadLine): number {
  const inputCost = (line.requestsPerMonth * line.avgInputTokens * model.inputPricePer1M) / 1_000_000;
  const outputCost = (line.requestsPerMonth * line.avgOutputTokens * model.outputPricePer1M) / 1_000_000;
  return inputCost + outputCost;
}

function cachedMonthlyCost(model: Model, line: WorkloadLine): number {
  // prefix (repeated) portion uses cached input price if available
  const prefixTokens = line.avgInputTokens * line.cacheHitRate;
  const restTokens = line.avgInputTokens * (1 - line.cacheHitRate);
  const cachedPrice = model.cachedInputPricePer1M ?? model.inputPricePer1M;
  const inputCost =
    (line.requestsPerMonth * prefixTokens * cachedPrice) / 1_000_000 +
    (line.requestsPerMonth * restTokens * model.inputPricePer1M) / 1_000_000;
  const outputCost = (line.requestsPerMonth * line.avgOutputTokens * model.outputPricePer1M) / 1_000_000;
  return inputCost + outputCost;
}

function batchApply(cost: number, share: number, discount: number): number {
  // batchable share gets (1-discount) price; rest full
  return cost * (1 - share * discount);
}

function qualifyingModels(line: WorkloadLine): Model[] {
  const minRank = requiredTierRank(line.taskType, line.qualityReq);
  return MODELS.filter((m) => m.tierRank >= minRank);
}

function cheapestQualifying(line: WorkloadLine): Model {
  const cands = qualifyingModels(line);
  let best = cands[0];
  let bestCost = monthlyCost(best, line);
  for (const m of cands) {
    const c = monthlyCost(m, line);
    if (c < bestCost) {
      best = m;
      bestCost = c;
    }
  }
  return best;
}

function smallModelForRouting(recommended: Model, line: WorkloadLine): Model | null {
  // cheapest model at least two tiers below recommended (small/tiny) that is cheaper
  const cands = MODELS.filter((m) => m.tierRank <= Math.max(1, recommended.tierRank - 2));
  if (cands.length === 0) return null;
  let best = cands[0];
  let bestCost = monthlyCost(best, line);
  for (const m of cands) {
    const c = monthlyCost(m, line);
    if (c < bestCost) {
      best = m;
      bestCost = c;
    }
  }
  if (best.id === recommended.id) return null;
  if (monthlyCost(best, line) >= monthlyCost(recommended, line)) return null;
  return best;
}

export function analyzeLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  if (!current) throw new Error(`Unknown model ${line.modelId}`);

  const currentMonthlyCost = monthlyCost(current, line);

  // 1. Downgrade: cheapest qualifying model
  const recommended = cheapestQualifying(line);
  const baseRecommendedCost = monthlyCost(recommended, line);
  const downgradeSaving = Math.max(0, currentMonthlyCost - baseRecommendedCost);

  // 2. Caching on recommended model
  const cachedCost = cachedMonthlyCost(recommended, line);
  const cachingSaving = Math.max(0, baseRecommendedCost - cachedCost);

  // 3. Batch on recommended model
  const batchedCost = batchApply(cachedCost, line.batchableShare, recommended.batchDiscount);
  const batchSaving = Math.max(0, cachedCost - batchedCost);

  // 4. Routing: 30% easy traffic -> small model
  let routingCost = batchedCost;
  const small = smallModelForRouting(recommended, line);
  let routingSaving = 0;
  if (small) {
    // hard 70% stays on recommended (with caching+batch), easy 30% on small (with caching+batch for that share)
    const hardCost = batchedCost * (1 - ROUTING_EASY_SHARE);
    const smallCached = cachedMonthlyCost(small, line);
    const smallBatched = batchApply(smallCached, line.batchableShare, small.batchDiscount);
    const easyCost = smallBatched * ROUTING_EASY_SHARE;
    routingCost = hardCost + easyCost;
    routingSaving = Math.max(0, batchedCost - routingCost);
  }

  // 5. Committed capacity: 20% off final
  const committedCost = routingCost * (1 - COMMITTED_DISCOUNT);
  const committedSaving = routingCost - committedCost;

  const optimisedMonthlyCost = committedCost;
  const savingsMonthly = currentMonthlyCost - optimisedMonthlyCost;

  const leverSavings: LeverBreakdown = {
    downgrade: downgradeSaving,
    caching: cachingSaving,
    batch: batchSaving,
    routing: routingSaving,
    committed: committedSaving,
  };

  // Top 3 options: cheapest qualifying models by raw cost
  const opts = qualifyingModels(line)
    .map((m) => ({
      model: m,
      cost: monthlyCost(m, line),
    }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 3);

  const topOptions: ModelOption[] = opts.map((o, i) => ({
    modelId: o.model.id,
    displayName: o.model.displayName,
    provider: o.model.provider,
    monthlyCost: o.cost,
    tier: o.model.tier,
    tradeoff:
      i === 0
        ? "Cheapest option that meets your quality bar; check latency and tool-use support for your stack."
        : i === 1
        ? "Middle ground on price and capability."
        : "Highest capability of the three; use if quality regressions appear.",
  }));

  const reason =
    recommended.id === current.id
      ? `Keep ${current.displayName}: it is already the cheapest model meeting your quality bar; savings come from caching, batch, routing and committed capacity.`
      : `Move ${current.displayName} -> ${recommended.displayName}: cheapest model meeting your quality bar for ${line.taskType}, saving on every request.`;

  return {
    lineId: line.id,
    currentModelId: current.id,
    currentModelName: current.displayName,
    recommendedModelId: recommended.id,
    recommendedModelName: recommended.displayName,
    currentMonthlyCost,
    optimisedMonthlyCost,
    savingsMonthly,
    reason,
    leverSavings,
    topOptions,
  };
}

export function analyzeReport(lines: WorkloadLine[]): {
  results: LineResult[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  savingsMonthly: number;
  savingsAnnual: number;
} {
  const results = lines.map(analyzeLine);
  const currentMonthlyCost = results.reduce((s, r) => s + r.currentMonthlyCost, 0);
  const optimisedMonthlyCost = results.reduce((s, r) => s + r.optimisedMonthlyCost, 0);
  const savingsMonthly = currentMonthlyCost - optimisedMonthlyCost;
  const savingsAnnual = savingsMonthly * 12;
  return { results, currentMonthlyCost, optimisedMonthlyCost, savingsMonthly, savingsAnnual };
}

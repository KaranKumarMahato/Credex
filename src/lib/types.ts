export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "code"
  | "rag"
  | "agentic";

export type QualityReq = "frontier" | "good" | "cheapest";

export interface Model {
  id: string;
  provider: Provider;
  name: string;
  displayName: string;
  inputPricePer1M: number;
  outputPricePer1M: number;
  cachedInputPricePer1M: number | null;
  batchDiscount: number;
  contextWindow: number;
  tier: "frontier" | "strong" | "mid" | "small" | "tiny";
  tierRank: number;
}

export interface WorkloadLine {
  id: string;
  provider: Provider;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityReq: QualityReq;
  cacheHitRate: number; // 0..1 share of input that is repeated prefix
  batchableShare: number; // 0..1 share of requests that can wait 24h
}

export interface LeverBreakdown {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committed: number;
}

export interface ModelOption {
  modelId: string;
  displayName: string;
  provider: Provider;
  monthlyCost: number;
  tier: string;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  currentModelName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  currentMonthlyCost: number;
  optimisedMonthlyCost: number; // after all levers
  savingsMonthly: number;
  reason: string;
  leverSavings: LeverBreakdown;
  topOptions: ModelOption[];
  inferred?: string[];
}

export interface Report {
  id: string;
  createdAt: string;
  lines: WorkloadLine[];
  results: LineResult[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  savingsMonthly: number;
  savingsAnnual: number;
  highSavings: boolean;
  lowSavings: boolean;
}

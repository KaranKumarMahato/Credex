import { TaskType, QualityReq } from "./types";

// Minimum tier rank a model must have to satisfy a quality requirement for a task type.
export function requiredTierRank(taskType: TaskType, qualityReq: QualityReq): number {
  const base: Record<TaskType, { frontier: number; good: number; cheapest: number }> = {
    chat: { frontier: 5, good: 4, cheapest: 3 },
    classification: { frontier: 5, good: 3, cheapest: 2 },
    summarization: { frontier: 5, good: 3, cheapest: 2 },
    code: { frontier: 5, good: 4, cheapest: 3 },
    rag: { frontier: 5, good: 4, cheapest: 3 },
    agentic: { frontier: 5, good: 4, cheapest: 3 },
  };
  return base[taskType][qualityReq === "frontier" ? "frontier" : qualityReq === "good" ? "good" : "cheapest"];
}

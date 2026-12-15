import { describe, it, expect } from "vitest";
import { intakeResultSchema, workloadLineSchema } from "@/lib/schema";

describe("intake validation", () => {
  it("accepts valid intake output", () => {
    const data = {
      lines: [
        {
          provider: "openai",
          modelId: "gpt-4o",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: "chat",
          qualityReq: "good",
          cacheHitRate: 0.4,
          batchableShare: 0.1,
          inferred: ["requestsPerMonth"],
        },
      ],
    };
    const res = intakeResultSchema.safeParse(data);
    expect(res.success).toBe(true);
  });

  it("rejects invalid provider", () => {
    const data = {
      lines: [
        {
          provider: "foo",
          modelId: "gpt-4o",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 200,
          taskType: "chat",
          qualityReq: "good",
          cacheHitRate: 0.4,
          batchableShare: 0.1,
        },
      ],
    };
    const res = intakeResultSchema.safeParse(data);
    expect(res.success).toBe(false);
  });

  it("rejects out-of-range cacheHitRate", () => {
    const data = {
      provider: "openai",
      modelId: "gpt-4o",
      requestsPerMonth: 1000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
      taskType: "chat",
      qualityReq: "good",
      cacheHitRate: 1.5,
      batchableShare: 0.1,
    };
    const res = workloadLineSchema.safeParse(data);
    expect(res.success).toBe(false);
  });
});

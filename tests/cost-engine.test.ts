import { describe, it, expect } from "vitest";
import { analyzeLine, analyzeReport } from "@/lib/cost-engine";
import { WorkloadLine } from "@/lib/types";

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "l1",
    provider: "openai",
    modelId: "gpt-4o",
    requestsPerMonth: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 300,
    taskType: "chat",
    qualityReq: "good",
    cacheHitRate: 0.5,
    batchableShare: 0.3,
    ...overrides,
  };
}

describe("cost engine", () => {
  it("computes current monthly cost correctly", () => {
    const r = analyzeLine(line());
    // 10000 * (1000*2.5 + 300*10)/1e6 = 10000*5.5/1e6? wait 1000*2.5=2500, 300*10=3000 total 5500 per req /1e6 = 0.0055 *10000 =55
    expect(r.currentMonthlyCost).toBeCloseTo(55, 2);
  });

  it("recommends a cheaper model for good quality chat", () => {
    const r = analyzeLine(line());
    expect(r.recommendedModelId).not.toBe("gpt-4o");
    expect(r.optimisedMonthlyCost).toBeLessThan(r.currentMonthlyCost);
  });

  it("levers sum to total savings (no double counting)", () => {
    const r = analyzeLine(line());
    const sum =
      r.leverSavings.downgrade +
      r.leverSavings.caching +
      r.leverSavings.batch +
      r.leverSavings.routing +
      r.leverSavings.committed;
    expect(sum).toBeCloseTo(r.savingsMonthly, 1);
  });

  it("caching saving is zero when cacheHitRate is 0", () => {
    const r = analyzeLine(line({ cacheHitRate: 0 }));
    expect(r.leverSavings.caching).toBeCloseTo(0, 2);
  });

  it("batch saving is zero when batchableShare is 0", () => {
    const r = analyzeLine(line({ batchableShare: 0 }));
    expect(r.leverSavings.batch).toBeCloseTo(0, 2);
  });

  it("already-efficient setup yields near-zero savings for cheapest small model", () => {
    const r = analyzeLine(line({ modelId: "gpt-4.1-nano", qualityReq: "cheapest", taskType: "classification", cacheHitRate: 0, batchableShare: 0 }));
    // should not invent large savings
    expect(r.savingsMonthly).toBeLessThan(50);
  });

  it("analyzeReport aggregates lines", () => {
    const rep = analyzeReport([line(), line({ id: "l2", modelId: "claude-opus-4", provider: "anthropic" })]);
    expect(rep.results.length).toBe(2);
    expect(rep.currentMonthlyCost).toBeGreaterThan(rep.optimisedMonthlyCost);
  });
});

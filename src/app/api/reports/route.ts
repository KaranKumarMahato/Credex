import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { workloadArraySchema } from "@/lib/schema";
import { analyzeReport } from "@/lib/cost-engine";
import { saveReport } from "@/lib/storage";
import { randomUUID } from "crypto";
import type { Report, WorkloadLine } from "@/lib/types";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = z.object({ lines: workloadArraySchema }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workload", details: parsed.error.flatten() }, { status: 400 });
  }
  const lines: WorkloadLine[] = parsed.data.lines.map((l, i) => ({
    ...l,
    id: l.id || `line-${i + 1}`,
  }));
  const analysis = analyzeReport(lines);
  const report: Report = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    lines,
    results: analysis.results,
    currentMonthlyCost: analysis.currentMonthlyCost,
    optimisedMonthlyCost: analysis.optimisedMonthlyCost,
    savingsMonthly: analysis.savingsMonthly,
    savingsAnnual: analysis.savingsAnnual,
    highSavings: analysis.savingsMonthly > 1000,
    lowSavings: analysis.savingsMonthly < 50,
  };
  await saveReport(report);
  return NextResponse.json({ id: report.id });
}

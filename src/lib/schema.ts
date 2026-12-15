import { z } from "zod";

export const taskTypeSchema = z.enum([
  "chat",
  "classification",
  "summarization",
  "code",
  "rag",
  "agentic",
]);

export const qualityReqSchema = z.enum(["frontier", "good", "cheapest"]);

export const workloadLineSchema = z.object({
  id: z.string().optional(),
  provider: z.enum(["openai", "anthropic", "google", "mistral", "deepseek", "groq"]),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().min(0).max(1_000_000_000),
  avgInputTokens: z.number().min(0).max(1_000_000),
  avgOutputTokens: z.number().min(0).max(1_000_000),
  taskType: taskTypeSchema,
  qualityReq: qualityReqSchema,
  cacheHitRate: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const workloadArraySchema = z.array(workloadLineSchema).min(1).max(20);

export const intakeResultSchema = z.object({
  lines: z.array(
    z.object({
      provider: z.enum(["openai", "anthropic", "google", "mistral", "deepseek", "groq"]),
      modelId: z.string(),
      requestsPerMonth: z.number(),
      avgInputTokens: z.number(),
      avgOutputTokens: z.number(),
      taskType: taskTypeSchema,
      qualityReq: qualityReqSchema,
      cacheHitRate: z.number(),
      batchableShare: z.number(),
      inferred: z.array(z.string()).optional(),
    })
  ),
});

export type WorkloadLineInput = z.infer<typeof workloadLineSchema>;
export type IntakeResult = z.infer<typeof intakeResultSchema>;

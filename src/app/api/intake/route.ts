import { NextRequest, NextResponse } from "next/server";
import { intakeResultSchema } from "@/lib/schema";

const MAX_INPUT = 2000;
const RATE_LIMIT_PER_MIN = 5;
const DAILY_SPEND_CAP_USD = 5;

// In-memory (per-instance) counters
const ipHits = new Map<string, { count: number; reset: number }>();
const spend = { date: new Date().toDateString(), usd: 0 };

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.reset) {
    ipHits.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_PER_MIN) return false;
  entry.count++;
  return true;
}

const SYSTEM_PROMPT = `You convert a plain-English description of an LLM workload into structured JSON.
Return ONLY valid JSON matching this schema:
{
  "lines": [
    {
      "provider": one of openai|anthropic|google|mistral|deepseek|groq,
      "modelId": string (must be one of the catalog ids),
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": one of chat|classification|summarization|code|rag|agentic,
      "qualityReq": one of frontier|good|cheapest,
      "cacheHitRate": number 0..1,
      "batchableShare": number 0..1,
      "inferred": string[] (field names you guessed)
    }
  ]
}
Catalog model ids:
openai: gpt-4o, gpt-4o-mini, gpt-4.1-nano
anthropic: claude-opus-4, claude-sonnet-4, claude-haiku-3.5
google: gemini-2.5-pro, gemini-2.5-flash, gemini-2.5-flash-lite
mistral: mistral-large, mistral-small, ministral-8b
deepseek: deepseek-reasoner, deepseek-chat, deepseek-coder
groq: llama-3.3-70b, llama-3.1-8b, llama-4-scout
If the user does not name a model, default to gpt-4o and mark modelId inferred.
Estimate token counts if missing (typical chat ~800 input/300 output). Mark inferred.
cacheHitRate: fraction of input that is a repeated system prompt/context (0 if unknown).
batchableShare: fraction of requests that can wait up to 24h (0 if interactive).
qualityReq: "must stay frontier" -> frontier; "good enough" -> good; default good.
Return JSON only, no markdown.`;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded. Try again in a minute." }, { status: 429 });
  }

  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const text = (body.text || "").trim();
  if (!text) return NextResponse.json({ error: "Empty input" }, { status: 400 });
  if (text.length > MAX_INPUT) {
    return NextResponse.json({ error: `Input too long (max ${MAX_INPUT} chars)` }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "AI intake is not configured on this server." }, { status: 503 });
  }

  // daily spend cap check
  if (spend.date !== new Date().toDateString()) {
    spend.date = new Date().toDateString();
    spend.usd = 0;
  }
  if (spend.usd >= DAILY_SPEND_CAP_USD) {
    return NextResponse.json({ error: "Daily AI spend cap reached. Please use the manual form." }, { status: 503 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 1200,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      return NextResponse.json({ error: "LLM call failed. Use the manual form." }, { status: 502 });
    }
    const data = await res.json();
    // track spend (rough: $0.15/1M in, $0.60/1M out for gpt-4o-mini)
    const usage = data.usage || {};
    const cost = ((usage.prompt_tokens || 0) * 0.15 + (usage.completion_tokens || 0) * 0.6) / 1_000_000;
    spend.usd += cost;

    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("no content");
    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json({ error: "Invalid LLM output. Use the manual form." }, { status: 502 });
    }
    const validated = intakeResultSchema.safeParse(parsed);
    if (!validated.success) {
      return NextResponse.json({ error: "LLM output failed validation. Use the manual form." }, { status: 502 });
    }
    return NextResponse.json(validated.data);
  } catch {
    clearTimeout(timeout);
    return NextResponse.json({ error: "LLM call failed or timed out. Use the manual form." }, { status: 502 });
  }
}

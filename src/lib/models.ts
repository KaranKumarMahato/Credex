import { Model, Provider } from "./types";

export const MODELS: Model[] = [
  // OpenAI
  { id: "gpt-4o", provider: "openai", name: "gpt-4o", displayName: "GPT-4o", inputPricePer1M: 2.5, outputPricePer1M: 10.0, cachedInputPricePer1M: 1.25, batchDiscount: 0.5, contextWindow: 128000, tier: "frontier", tierRank: 5 },
  { id: "gpt-4o-mini", provider: "openai", name: "gpt-4o-mini", displayName: "GPT-4o mini", inputPricePer1M: 0.15, outputPricePer1M: 0.6, cachedInputPricePer1M: 0.075, batchDiscount: 0.5, contextWindow: 128000, tier: "mid", tierRank: 3 },
  { id: "gpt-4.1-nano", provider: "openai", name: "gpt-4.1-nano", displayName: "GPT-4.1 nano", inputPricePer1M: 0.1, outputPricePer1M: 0.4, cachedInputPricePer1M: 0.05, batchDiscount: 0.5, contextWindow: 1000000, tier: "small", tierRank: 2 },
  // Anthropic
  { id: "claude-opus-4", provider: "anthropic", name: "claude-opus-4", displayName: "Claude Opus 4", inputPricePer1M: 15.0, outputPricePer1M: 75.0, cachedInputPricePer1M: 1.5, batchDiscount: 0.5, contextWindow: 200000, tier: "frontier", tierRank: 5 },
  { id: "claude-sonnet-4", provider: "anthropic", name: "claude-sonnet-4", displayName: "Claude Sonnet 4", inputPricePer1M: 3.0, outputPricePer1M: 15.0, cachedInputPricePer1M: 0.3, batchDiscount: 0.5, contextWindow: 200000, tier: "strong", tierRank: 4 },
  { id: "claude-haiku-3.5", provider: "anthropic", name: "claude-haiku-3.5", displayName: "Claude Haiku 3.5", inputPricePer1M: 0.8, outputPricePer1M: 4.0, cachedInputPricePer1M: 0.08, batchDiscount: 0.5, contextWindow: 200000, tier: "mid", tierRank: 3 },
  // Google
  { id: "gemini-2.5-pro", provider: "google", name: "gemini-2.5-pro", displayName: "Gemini 2.5 Pro", inputPricePer1M: 1.25, outputPricePer1M: 10.0, cachedInputPricePer1M: 0.3125, batchDiscount: 0.5, contextWindow: 1000000, tier: "frontier", tierRank: 5 },
  { id: "gemini-2.5-flash", provider: "google", name: "gemini-2.5-flash", displayName: "Gemini 2.5 Flash", inputPricePer1M: 0.3, outputPricePer1M: 2.5, cachedInputPricePer1M: 0.075, batchDiscount: 0.5, contextWindow: 1000000, tier: "mid", tierRank: 3 },
  { id: "gemini-2.5-flash-lite", provider: "google", name: "gemini-2.5-flash-lite", displayName: "Gemini 2.5 Flash-Lite", inputPricePer1M: 0.1, outputPricePer1M: 0.4, cachedInputPricePer1M: 0.025, batchDiscount: 0.5, contextWindow: 1000000, tier: "small", tierRank: 2 },
  // Mistral
  { id: "mistral-large", provider: "mistral", name: "mistral-large-latest", displayName: "Mistral Large", inputPricePer1M: 2.0, outputPricePer1M: 6.0, cachedInputPricePer1M: null, batchDiscount: 0.5, contextWindow: 128000, tier: "strong", tierRank: 4 },
  { id: "mistral-small", provider: "mistral", name: "mistral-small-latest", displayName: "Mistral Small", inputPricePer1M: 0.2, outputPricePer1M: 0.6, cachedInputPricePer1M: null, batchDiscount: 0.5, contextWindow: 32000, tier: "mid", tierRank: 3 },
  { id: "ministral-8b", provider: "mistral", name: "ministral-8b-latest", displayName: "Ministral 8B", inputPricePer1M: 0.1, outputPricePer1M: 0.1, cachedInputPricePer1M: null, batchDiscount: 0.5, contextWindow: 128000, tier: "small", tierRank: 2 },
  // DeepSeek
  { id: "deepseek-reasoner", provider: "deepseek", name: "deepseek-reasoner", displayName: "DeepSeek R1", inputPricePer1M: 0.55, outputPricePer1M: 2.19, cachedInputPricePer1M: 0.14, batchDiscount: 0.5, contextWindow: 64000, tier: "strong", tierRank: 4 },
  { id: "deepseek-chat", provider: "deepseek", name: "deepseek-chat", displayName: "DeepSeek V3", inputPricePer1M: 0.27, outputPricePer1M: 1.1, cachedInputPricePer1M: 0.07, batchDiscount: 0.5, contextWindow: 64000, tier: "mid", tierRank: 3 },
  { id: "deepseek-coder", provider: "deepseek", name: "deepseek-coder", displayName: "DeepSeek Coder", inputPricePer1M: 0.14, outputPricePer1M: 0.28, cachedInputPricePer1M: null, batchDiscount: 0.5, contextWindow: 64000, tier: "small", tierRank: 2 },
  // Groq (Llama)
  { id: "llama-3.3-70b", provider: "groq", name: "llama-3.3-70b-versatile", displayName: "Llama 3.3 70B (Groq)", inputPricePer1M: 0.59, outputPricePer1M: 0.79, cachedInputPricePer1M: null, batchDiscount: 0.5, contextWindow: 128000, tier: "strong", tierRank: 4 },
  { id: "llama-3.1-8b", provider: "groq", name: "llama-3.1-8b-instant", displayName: "Llama 3.1 8B (Groq)", inputPricePer1M: 0.05, outputPricePer1M: 0.08, cachedInputPricePer1M: null, batchDiscount: 0.5, contextWindow: 128000, tier: "small", tierRank: 2 },
  { id: "llama-4-scout", provider: "groq", name: "llama-4-scout", displayName: "Llama 4 Scout (Groq)", inputPricePer1M: 0.11, outputPricePer1M: 0.34, cachedInputPricePer1M: null, batchDiscount: 0.5, contextWindow: 128000, tier: "mid", tierRank: 3 },
];

export function getModel(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}

export const PROVIDERS: { id: Provider; name: string }[] = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "google", name: "Google (Gemini)" },
  { id: "mistral", name: "Mistral" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "groq", name: "Groq (Llama)" },
];

export function modelsByProvider(p: Provider): Model[] {
  return MODELS.filter((m) => m.provider === p);
}

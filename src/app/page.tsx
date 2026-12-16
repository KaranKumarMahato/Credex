"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PROVIDERS, modelsByProvider } from "@/lib/models";
import { WorkloadLine } from "@/lib/types";
import { taskTypeSchema, qualityReqSchema } from "@/lib/schema";

const STORAGE_KEY = "meterline_workload_v1";

const defaultLine = (): WorkloadLine => ({
  id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  provider: "openai",
  modelId: "gpt-4o",
  requestsPerMonth: 10000,
  avgInputTokens: 1000,
  avgOutputTokens: 300,
  taskType: "chat",
  qualityReq: "good",
  cacheHitRate: 0.6,
  batchableShare: 0.2,
});

export default function Home() {
  const router = useRouter();
  const [lines, setLines] = useState<WorkloadLine[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed as WorkloadLine[];
      }
    } catch {}
    return [defaultLine()];
  });
  const [intakeText, setIntakeText] = useState("");
  const [intakeStatus, setIntakeStatus] = useState<string | null>(null);
  const [inferredFields, setInferredFields] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function addLine() {
    setLines((ls) => [...ls, defaultLine()]);
  }

  function removeLine(id: string) {
    setLines((ls) => (ls.length > 1 ? ls.filter((l) => l.id !== id) : ls));
  }

  async function runIntake() {
    setIntakeStatus("Extracting…");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: intakeText }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setIntakeStatus(j.error || "Intake failed. Use the manual form.");
        return;
      }
      const data = await res.json();
      const newLines: WorkloadLine[] = (data.lines || []).map((l: Record<string, unknown>, i: number) => ({
        id: `line-${Date.now()}-${i}`,
        provider: l.provider as WorkloadLine["provider"],
        modelId: String(l.modelId),
        requestsPerMonth: Number(l.requestsPerMonth),
        avgInputTokens: Number(l.avgInputTokens),
        avgOutputTokens: Number(l.avgOutputTokens),
        taskType: l.taskType as WorkloadLine["taskType"],
        qualityReq: l.qualityReq as WorkloadLine["qualityReq"],
        cacheHitRate: Number(l.cacheHitRate),
        batchableShare: Number(l.batchableShare),
      }));
      setLines(newLines.length ? newLines : [defaultLine()]);
      const inferred: Record<string, string[]> = {};
      (data.lines || []).forEach((l: Record<string, unknown>, i: number) => {
        if (Array.isArray(l.inferred)) inferred[`line-${i}`] = l.inferred.map(String);
      });
      setInferredFields(inferred);
      setIntakeStatus("Extracted. Review and edit below, then calculate.");
    } catch {
      setIntakeStatus("Intake failed. Use the manual form.");
    }
  }

  async function calculate() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      if (!res.ok) throw new Error("report failed");
      const { id } = await res.json();
      router.push(`/report/${id}`);
    } catch {
      setSubmitting(false);
      alert("Could not create report.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-5xl mx-auto p-6 space-y-8">
        <header className="space-y-2">
          <h1 className="text-4xl font-bold">LLM Cost Optimizer</h1>
          <p className="text-slate-600">
            Find the cheaper models, caching, and batch pricing your LLM workload is missing.
          </p>
        </header>

        <section className="bg-white rounded-2xl shadow p-6 space-y-3">
          <h2 className="text-xl font-semibold">Describe your workload in plain English</h2>
          <textarea
            className="w-full border rounded-lg p-3 min-h-[100px]"
            placeholder='e.g. "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."'
            value={intakeText}
            onChange={(e) => setIntakeText(e.target.value)}
            maxLength={2000}
          />
          <button
            onClick={runIntake}
            disabled={!intakeText.trim()}
            className="bg-slate-900 text-white px-5 py-2 rounded-lg disabled:opacity-50"
          >
            Extract workload
          </button>
          {intakeStatus && <p className="text-sm text-slate-600">{intakeStatus}</p>}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Workload lines</h2>
            <button onClick={addLine} className="text-sm text-blue-600">+ Add line</button>
          </div>

          {lines.map((line, idx) => (
            <div key={line.id} className="bg-white rounded-2xl shadow p-6 space-y-3">
              <div className="flex justify-between items-center">
                <div className="font-medium">Line {idx + 1}</div>
                <button onClick={() => removeLine(line.id)} className="text-sm text-red-500">Remove</button>
              </div>
              {inferredFields[`line-${idx}`] && (
                <div className="text-xs text-amber-600">
                  Inferred: {inferredFields[`line-${idx}`].join(", ")}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-sm">Provider</span>
                  <select
                    className="w-full border rounded-lg px-3 py-2"
                    value={line.provider}
                    onChange={(e) => {
                      const p = e.target.value as WorkloadLine["provider"];
                      const ms = modelsByProvider(p);
                      updateLine(line.id, { provider: p, modelId: ms[0]?.id || line.modelId });
                    }}
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Model</span>
                  <select
                    className="w-full border rounded-lg px-3 py-2"
                    value={line.modelId}
                    onChange={(e) => updateLine(line.id, { modelId: e.target.value })}
                  >
                    {modelsByProvider(line.provider).map((m) => (
                      <option key={m.id} value={m.id}>{m.displayName}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Requests / month</span>
                  <input type="number" className="w-full border rounded-lg px-3 py-2" value={line.requestsPerMonth}
                    onChange={(e) => updateLine(line.id, { requestsPerMonth: Number(e.target.value) })} />
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Avg input tokens</span>
                  <input type="number" className="w-full border rounded-lg px-3 py-2" value={line.avgInputTokens}
                    onChange={(e) => updateLine(line.id, { avgInputTokens: Number(e.target.value) })} />
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Avg output tokens</span>
                  <input type="number" className="w-full border rounded-lg px-3 py-2" value={line.avgOutputTokens}
                    onChange={(e) => updateLine(line.id, { avgOutputTokens: Number(e.target.value) })} />
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Task type</span>
                  <select className="w-full border rounded-lg px-3 py-2" value={line.taskType}
                    onChange={(e) => updateLine(line.id, { taskType: e.target.value as WorkloadLine["taskType"] })}>
                    {taskTypeSchema.options.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Quality requirement</span>
                  <select className="w-full border rounded-lg px-3 py-2" value={line.qualityReq}
                    onChange={(e) => updateLine(line.id, { qualityReq: e.target.value as WorkloadLine["qualityReq"] })}>
                    {qualityReqSchema.options.map((q) => <option key={q} value={q}>{q}</option>)}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Repeated prefix share (0-1)</span>
                  <input type="number" step="0.1" min="0" max="1" className="w-full border rounded-lg px-3 py-2" value={line.cacheHitRate}
                    onChange={(e) => updateLine(line.id, { cacheHitRate: Number(e.target.value) })} />
                </label>
                <label className="space-y-1">
                  <span className="text-sm">Batchable share (0-1)</span>
                  <input type="number" step="0.1" min="0" max="1" className="w-full border rounded-lg px-3 py-2" value={line.batchableShare}
                    onChange={(e) => updateLine(line.id, { batchableShare: Number(e.target.value) })} />
                </label>
              </div>
            </div>
          ))}
        </section>

        <div className="flex justify-end">
          <button
            onClick={calculate}
            disabled={submitting}
            className="bg-emerald-600 text-white px-6 py-3 rounded-lg text-lg disabled:opacity-50"
          >
            {submitting ? "Calculating…" : "Calculate savings"}
          </button>
        </div>
      </div>
    </main>
  );
}

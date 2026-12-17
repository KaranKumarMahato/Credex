"use client";

import { useState } from "react";
import { Report, LineResult } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function ReportView({ report }: { report: Report }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const leverTotals = report.results.reduce(
    (acc, r) => {
      acc.downgrade += r.leverSavings.downgrade;
      acc.caching += r.leverSavings.caching;
      acc.batch += r.leverSavings.batch;
      acc.routing += r.leverSavings.routing;
      acc.committed += r.leverSavings.committed;
      return acc;
    },
    { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 }
  );

  const chartData = [
    { name: "Downgrade", value: Math.round(leverTotals.downgrade) },
    { name: "Caching", value: Math.round(leverTotals.caching) },
    { name: "Batch", value: Math.round(leverTotals.batch) },
    { name: "Routing", value: Math.round(leverTotals.routing) },
    { name: "Committed", value: Math.round(leverTotals.committed) },
  ];

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Sending…");
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, company, role, spendBand: band, reportId: report.id }),
    });
    if (res.ok) setStatus("Saved. Check your email for the report link.");
    else setStatus("Could not save. Try again.");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold">LLM Cost Report</h1>
          <p className="text-slate-600">Generated {new Date(report.createdAt).toLocaleDateString()}</p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="text-sm text-slate-500">Current monthly</div>
            <div className="text-3xl font-bold">${Math.round(report.currentMonthlyCost).toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="text-sm text-slate-500">Optimised monthly</div>
            <div className="text-3xl font-bold text-emerald-600">${Math.round(report.optimisedMonthlyCost).toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="text-sm text-slate-500">Annual savings</div>
            <div className="text-3xl font-bold text-emerald-600">${Math.round(report.savingsAnnual).toLocaleString()}</div>
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Savings by lever</h2>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981">
                  {chartData.map((_, i) => (
                    <Cell key={i} fill="#10b981" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {report.results.map((r: LineResult) => (
          <section key={r.lineId} className="bg-white rounded-2xl shadow p-6 space-y-3">
            <h3 className="text-lg font-semibold">
              {r.currentModelName} → {r.recommendedModelName}
            </h3>
            <p className="text-slate-600 text-sm">{r.reason}</p>
            <div className="text-sm">
              ${Math.round(r.currentMonthlyCost).toLocaleString()}/mo → ${Math.round(r.optimisedMonthlyCost).toLocaleString()}/mo
              <span className="text-emerald-600 font-semibold"> (save ${Math.round(r.savingsMonthly).toLocaleString()}/mo)</span>
            </div>
            <div className="mt-3">
              <div className="text-sm font-medium mb-1">Top options</div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th>Model</th><th>Monthly</th><th>Tier</th><th>Trade-off</th>
                  </tr>
                </thead>
                <tbody>
                  {r.topOptions.map((o) => (
                    <tr key={o.modelId} className="border-t">
                      <td className="py-1">{o.displayName}</td>
                      <td>${Math.round(o.monthlyCost).toLocaleString()}</td>
                      <td>{o.tier}</td>
                      <td className="text-slate-500">{o.tradeoff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        {report.highSavings && (
          <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-emerald-800">Capture more of these savings with Meterline</h2>
            <p className="text-emerald-700 mt-2">
              Meterline sells committed-use capacity at a discount and routes each request to the cheapest model that can handle it. Book a call to see how much more you could save.
            </p>
            <a
              href="https://cal.com/meterline/demo"
              className="inline-block mt-4 bg-emerald-600 text-white px-5 py-2 rounded-lg"
            >
              Book a call
            </a>
          </section>
        )}

        {report.lowSavings && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-amber-800">Already efficient — or small savings</h2>
            <p className="text-amber-700 mt-2">
              Your setup is already lean. Sign up to be emailed when prices drop for your stack.
            </p>
          </section>
        )}

        <section className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Save this report</h2>
          <form onSubmit={submitLead} className="space-y-3">
            <input
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
            <input placeholder="Company (optional)" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
            <input placeholder="Role (optional)" value={role} onChange={(e) => setRole(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
            <select value={band} onChange={(e) => setBand(e.target.value)} className="w-full border rounded-lg px-3 py-2">
              <option value="">Monthly LLM spend band (optional)</option>
              <option value="<1k">&lt;$1k</option>
              <option value="1-10k">$1k–$10k</option>
              <option value="10-50k">$10k–$50k</option>
              <option value="50k+">$50k+</option>
            </select>
            <button type="submit" className="bg-slate-900 text-white px-5 py-2 rounded-lg">Email me the report</button>
            {status && <p className="text-sm text-slate-600">{status}</p>}
          </form>
        </section>
      </div>
    </main>
  );
}

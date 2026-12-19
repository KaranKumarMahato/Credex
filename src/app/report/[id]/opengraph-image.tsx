import { ImageResponse } from "next/og";
import { getReport } from "@/lib/storage";

export const runtime = "nodejs";
export const alt = "LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  const savings = report ? Math.round(report.savingsMonthly).toLocaleString() : "0";
  const current = report ? Math.round(report.currentMonthlyCost).toLocaleString() : "0";

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px",
          background: "linear-gradient(135deg, #0f172a, #1e293b)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#cbd5e1" }}>
          Meterline LLM Cost Optimizer
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 800, marginTop: 20 }}>
          {`Save $${savings}/month`}
        </div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 16, color: "#e2e8f0" }}>
          {`Current spend $${current}/mo -> optimised`}
        </div>
        <div style={{ display: "flex", fontSize: 24, marginTop: 40, color: "#94a3b8" }}>
          meterline.app
        </div>
      </div>
    ),
    { ...size }
  );

  const buffer = await image.arrayBuffer();
  return new Response(buffer, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
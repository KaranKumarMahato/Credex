import { ImageResponse } from "next/og";
import { getReport } from "@/lib/storage";

export const alt = "LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  const savings = report ? report.savingsMonthly : 0;
  const current = report ? report.currentMonthlyCost : 0;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 60,
          background: "linear-gradient(135deg,#0f172a,#1e293b)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, opacity: 0.7 }}>Meterline LLM Cost Optimizer</div>
        <div style={{ fontSize: 72, fontWeight: 800, marginTop: 20 }}>
          Save ${Math.round(savings).toLocaleString()}/month
        </div>
        <div style={{ fontSize: 32, marginTop: 16, opacity: 0.8 }}>
          Current spend ${Math.round(current).toLocaleString()}/mo → optimised
        </div>
        <div style={{ fontSize: 24, marginTop: 40, opacity: 0.6 }}>meterline.app</div>
      </div>
    ),
    size
  );
}
